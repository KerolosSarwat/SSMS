import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

// ─── Doctor Revenue Reports ─────────────────────────────────────────────────

const getDoctorRevenueReportSchema = z.object({
    month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format'),
    doctorId: z.number().int().positive().optional()
});

export const getDoctorRevenueReport = async (req: Request, res: Response) => {
    try {
        // Support both month-based and date range queries
        const { month, doctorId, startDate, endDate } = req.query;
        
        let dateStart: Date;
        let dateEnd: Date;

        if (month) {
            const monthSchema = z.object({ month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format') });
            const { month: validatedMonth } = monthSchema.parse({ month });
            dateStart = new Date(`${validatedMonth}-01`);
            dateEnd = new Date(dateStart);
            dateEnd.setMonth(dateEnd.getMonth() + 1);
        } else if (startDate && endDate) {
            dateStart = new Date(startDate as string);
            dateEnd = new Date(endDate as string);
            dateEnd.setHours(23, 59, 59, 999);
        } else {
            return res.status(400).json({ error: 'Either month or startDate/endDate is required' });
        }

        const doctorIdFilter = doctorId ? parseInt(doctorId as string) : undefined;

        // ── 1. Clinic-service charges ──────────────────────────────────────────
        const whereClause: any = {
            isVoided: false,
            doctorRevenueAmount: { gt: 0 },
            createdAt: { gte: dateStart, lte: dateEnd }
        };
        if (doctorIdFilter) whereClause.performerDoctorId = doctorIdFilter;

        const charges = await prisma.hmsExtraCharge.findMany({
            where: whereClause,
            include: {
                admission: {
                    select: {
                        id: true,
                        admissionNumber: true,
                        patient: { select: { id: true, firstName: true, lastName: true, mRN: true } },
                        admissionType: true,
                        admittedAt: true
                    }
                },
                performerDoctor: { select: { id: true, name: true, specialization: true } },
                hmsService: { select: { id: true, name: true, category: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        // ── 2. Surgery team commissions ────────────────────────────────────────
        const surgeryWhere: any = {
            feeAmount: { gt: 0 },
            admission: { admittedAt: { gte: dateStart, lte: dateEnd } }
        };
        if (doctorIdFilter) surgeryWhere.doctorId = doctorIdFilter;

        const surgeryTeamRecords = await prisma.hmsSurgeryTeam.findMany({
            where: surgeryWhere,
            include: {
                doctor: { select: { id: true, name: true, specialization: true } },
                admission: {
                    include: {
                        patient: { select: { firstName: true, lastName: true } },
                        surgeryPackage: { select: { name: true, surgeryType: true } }
                    }
                }
            },
            orderBy: { admission: { admittedAt: 'desc' } }
        });

        // ── 3. Group by doctor ─────────────────────────────────────────────────
        type DoctorGroup = {
            doctor: { id: number; name: string; specialization?: string | null };
            totalServices: number;
            totalSurgeries: number;
            totalServiceEarnings: number;
            totalSurgeryEarnings: number;
            totalDoctorEarnings: number;
            items: any[];
        };
        const groupings: Record<number, DoctorGroup> = {};

        const ensureGroup = (dId: number, doctor: any) => {
            if (!groupings[dId]) {
                groupings[dId] = {
                    doctor,
                    totalServices: 0,
                    totalSurgeries: 0,
                    totalServiceEarnings: 0,
                    totalSurgeryEarnings: 0,
                    totalDoctorEarnings: 0,
                    items: []
                };
            }
        };

        // Clinic services
        charges.forEach(c => {
            const dId = c.performerDoctorId!;
            if (!dId || !c.performerDoctor) return;
            ensureGroup(dId, c.performerDoctor);
            const revenue = Number(c.doctorRevenueAmount || 0);
            groupings[dId].totalServices += 1;
            groupings[dId].totalServiceEarnings += revenue;
            groupings[dId].totalDoctorEarnings += revenue;
            groupings[dId].items.push({
                id: `service-${c.id}`,
                type: 'SERVICE',
                date: c.createdAt,
                description: c.description,
                admissionNumber: c.admission.admissionNumber,
                patientName: `${c.admission.patient.firstName} ${c.admission.patient.lastName}`,
                unitPrice: Number(c.amount),
                quantity: c.quantity,
                totalPrice: Number(c.amount) * c.quantity,
                doctorShare: revenue
            });
        });

        // Surgery commissions
        surgeryTeamRecords.forEach((s: any) => {
            const dId = s.doctorId;
            if (!dId || !s.doctor) return;
            ensureGroup(dId, s.doctor);
            const revenue = Number(s.feeAmount || 0);
            groupings[dId].totalSurgeries += 1;
            groupings[dId].totalSurgeryEarnings += revenue;
            groupings[dId].totalDoctorEarnings += revenue;
            groupings[dId].items.push({
                id: `surgery-${s.id}`,
                type: 'SURGERY',
                date: s.admission.admittedAt,
                description: s.admission.surgeryPackage?.name || 'Surgery',
                surgeryType: s.admission.surgeryPackage?.surgeryType,
                admissionNumber: s.admission.admissionNumber,
                patientName: `${s.admission.patient.firstName} ${s.admission.patient.lastName}`,
                role: s.role,
                doctorShare: revenue,
                isPaid: s.isPaid
            });
        });

        // Sort items within each doctor group by date
        Object.values(groupings).forEach(g => {
            g.items.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
        });

        const report = Object.values(groupings);

        return res.status(200).json(report);
    } catch (error: any) {
        console.error('Error generating doctor revenue report:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── Detailed Doctor Revenue Report (with individual charges) ─────────────────

export const getDoctorRevenueDetails = async (req: Request, res: Response) => {
    try {
        const { month, doctorId } = getDoctorRevenueReportSchema.parse(req.query);
        
        if (!doctorId) {
            return res.status(400).json({ error: 'Doctor ID is required for detailed report' });
        }

        const monthStart = new Date(`${month}-01`);
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);

        const charges = await prisma.hmsExtraCharge.findMany({
            where: {
                performerDoctorId: doctorId,
                isVoided: false,
                doctorRevenueAmount: { gt: 0 },
                createdAt: {
                    gte: monthStart,
                    lt: monthEnd
                }
            },
            include: {
                admission: {
                    select: {
                        id: true,
                        admissionNumber: true,
                        patient: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                mRN: true
                            }
                        },
                        admissionType: true,
                        admittedAt: true
                    }
                },
                hmsService: {
                    select: {
                        id: true,
                        name: true,
                        category: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        // Get doctor details
        const doctor = await prisma.doctor.findUnique({
            where: { id: doctorId },
            select: { id: true, name: true, specialization: true }
        });

        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        // Calculate summary
        const totalRevenue = charges.reduce((sum, charge) => 
            sum + parseFloat(charge.doctorRevenueAmount?.toString() || '0'), 0);
        const totalServices = charges.length;
        const totalServiceValue = charges.reduce((sum, charge) => 
            sum + parseFloat(charge.amount.toString()) * charge.quantity, 0);

        return res.status(200).json({
            month,
            doctor,
            summary: {
                total_revenue: totalRevenue,
                total_services: totalServices,
                total_service_value: totalServiceValue,
                avg_revenue_per_service: totalServices > 0 ? totalRevenue / totalServices : 0,
                revenue_percentage: totalServiceValue > 0 ? 
                    Math.round((totalRevenue / totalServiceValue) * 100 * 100) / 100 : 0
            },
            charges: charges.map(charge => ({
                id: charge.id,
                date: charge.createdAt,
                service: charge.hmsService,
                quantity: charge.quantity,
                amount: parseFloat(charge.amount.toString()),
                doctor_revenue: parseFloat(charge.doctorRevenueAmount?.toString() || '0'),
                admission: {
                    number: charge.admission.admissionNumber,
                    patient: `${charge.admission.patient.firstName} ${charge.admission.patient.lastName}`,
                    patient_mrn: charge.admission.patient.mRN,
                    type: charge.admission.admissionType,
                    admitted_at: charge.admission.admittedAt
                },
                notes: charge.description
            }))
        });
    } catch (error: any) {
        console.error('Error generating doctor revenue details:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── Service Category Revenue Report ─────────────────────────────────────────

export const getServiceCategoryRevenueReport = async (req: Request, res: Response) => {
    try {
        const { month } = z.object({
            month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format')
        }).parse(req.query);
        
        const monthStart = new Date(`${month}-01`);
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);

        const report = await prisma.hmsExtraCharge.groupBy({
            by: ['category'],
            where: {
                isVoided: false,
                createdAt: {
                    gte: monthStart,
                    lt: monthEnd
                }
            },
            _sum: {
                amount: true,
                doctorRevenueAmount: true
            },
            _count: {
                id: true
            }
        });

        const formattedReport = report.map(item => ({
            category: item.category,
            total_amount: parseFloat(item._sum.amount?.toString() || '0'),
            total_doctor_revenue: parseFloat(item._sum.doctorRevenueAmount?.toString() || '0'),
            total_charges: item._count.id,
            revenue_percentage: item._sum.amount ? 
                Math.round((parseFloat(item._sum.doctorRevenueAmount?.toString() || '0') / 
                         parseFloat(item._sum.amount?.toString() || '0')) * 100 * 100) / 100 : 0
        }));

        return res.status(200).json({
            month,
            categories: formattedReport.sort((a, b) => b.total_amount - a.total_amount)
        });
    } catch (error: any) {
        console.error('Error generating service category revenue report:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── Admission Revenue Summary ───────────────────────────────────────────────

export const getAdmissionRevenueSummary = async (req: Request, res: Response) => {
    try {
        const { month } = z.object({
            month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format')
        }).parse(req.query);
        
        const monthStart = new Date(`${month}-01`);
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);

        const admissions = await prisma.hmsAdmission.findMany({
            where: {
                admittedAt: {
                    gte: monthStart,
                    lt: monthEnd
                }
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        mRN: true
                    }
                },
                extraCharges: {
                    where: { isVoided: false },
                    select: {
                        amount: true,
                        doctorRevenueAmount: true,
                        category: true,
                        createdAt: true
                    }
                },
                payments: {
                    select: {
                        amount: true,
                        paymentMethod: true,
                        createdAt: true
                    }
                }
            },
            orderBy: { admittedAt: 'desc' }
        });

        const summary = admissions.map(admission => {
            const totalCharges = admission.extraCharges.reduce((sum, charge) => 
                sum + parseFloat(charge.amount.toString()), 0);
            const totalDoctorRevenue = admission.extraCharges.reduce((sum, charge) => 
                sum + parseFloat(charge.doctorRevenueAmount?.toString() || '0'), 0);
            const totalPaid = admission.payments.reduce((sum, payment) => 
                sum + parseFloat(payment.amount.toString()), 0);

            return {
                admission: {
                    id: admission.id,
                    number: admission.admissionNumber,
                    type: admission.admissionType,
                    status: admission.status,
                    admitted_at: admission.admittedAt,
                    discharged_at: admission.dischargedAt
                },
                patient: {
                    name: `${admission.patient.firstName} ${admission.patient.lastName}`,
                    mrn: admission.patient.mRN
                },
                financial_summary: {
                    total_charges: totalCharges,
                    total_doctor_revenue: totalDoctorRevenue,
                    total_paid: totalPaid,
                    balance: totalCharges - totalPaid,
                    revenue_percentage: totalCharges > 0 ? 
                        Math.round((totalDoctorRevenue / totalCharges) * 100 * 100) / 100 : 0
                },
                charge_breakdown: admission.extraCharges.reduce((breakdown, charge) => {
                    const category = charge.category;
                    if (!breakdown[category]) {
                        breakdown[category] = { count: 0, amount: 0, doctor_revenue: 0 };
                    }
                    breakdown[category].count += 1;
                    breakdown[category].amount += parseFloat(charge.amount.toString());
                    breakdown[category].doctor_revenue += parseFloat(charge.doctorRevenueAmount?.toString() || '0');
                    return breakdown;
                }, {} as Record<string, { count: number; amount: number; doctor_revenue: number }>)
            };
        });

        return res.status(200).json({
            month,
            summary: {
                total_admissions: admissions.length,
                total_charges: summary.reduce((sum, s) => sum + s.financial_summary.total_charges, 0),
                total_doctor_revenue: summary.reduce((sum, s) => sum + s.financial_summary.total_doctor_revenue, 0),
                total_paid: summary.reduce((sum, s) => sum + s.financial_summary.total_paid, 0),
                total_balance: summary.reduce((sum, s) => sum + s.financial_summary.balance, 0)
            },
            admissions: summary
        });
    } catch (error: any) {
        console.error('Error generating admission revenue summary:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};
