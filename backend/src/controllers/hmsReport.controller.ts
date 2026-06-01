import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { calculateGoldenFormula } from '../services/surgeryBilling.service';

// 1. Cash Flow Report
export const getCashFlowReport = async (req: Request, res: Response) => {
    try {
        const { startDate, endDate } = req.query;

        const where: any = {};
        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) where.createdAt.gte = new Date(startDate as string);
            if (endDate) {
                const end = new Date(endDate as string);
                end.setHours(23, 59, 59, 999);
                where.createdAt.lte = end;
            }
        }

        const payments = await prisma.hmsAdmissionPayment.findMany({
            where,
            include: {
                admission: {
                    select: { admissionNumber: true, admissionType: true }
                },
                collectedBy: {
                    select: { username: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        const totalReceived = payments.reduce((sum, p) => sum + Number(p.amount), 0);
        const uniqueAdmissions = new Set(payments.map(p => p.admissionId)).size;

        return res.status(200).json({
            summary: { totalReceived, uniqueAdmissions },
            payments
        });
    } catch (error) {
        console.error('Error generating cash flow report:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// 2. In-House Debt Report
export const getInHouseDebtReport = async (req: Request, res: Response) => {
    try {
        const activeAdmissions = await prisma.hmsAdmission.findMany({
            where: { status: 'ACTIVE' },
            include: {
                patient: { select: { firstName: true, lastName: true, mRN: true } },
                bed: { select: { ward: true, roomNumber: true, bedLabel: true } }
            },
            orderBy: { admittedAt: 'desc' }
        });

        // Calculate outstanding balance (we will map it to include balance directly)
        const withDebt = activeAdmissions.map(adm => {
            const totalAmount = Number(adm.totalAmount);
            const totalPaid = Number(adm.totalPaid);
            const balance = totalAmount - totalPaid;
            return {
                ...adm,
                outstandingBalance: balance,
                statusTrafficLight: balance <= 0 ? 'GREEN' : (totalPaid / Math.max(totalAmount, 1)) >= 0.5 ? 'YELLOW' : 'RED'
            };
        });

        return res.status(200).json(withDebt);
    } catch (error) {
        console.error('Error generating in-house debt report:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// 3. Package Profitability Report
export const getPackageProfitabilityReport = async (req: Request, res: Response) => {
    try {
        const packages = await prisma.surgeryPackage.findMany({
            include: {
                admissions: {
                    include: {
                        extraCharges: true
                    }
                }
            }
        });

        const report = packages.map(pkg => {
            let totalExtraCharges = 0;
            pkg.admissions.forEach(adm => {
                adm.extraCharges.forEach(ec => {
                    totalExtraCharges += (Number(ec.amount) * ec.quantity);
                });
            });

            const totalCases = pkg.admissions.length;
            const totalPackageRevenue = totalCases * Number(pkg.price);

            return {
                id: pkg.id,
                packageName: pkg.name,
                packagePrice: Number(pkg.price),
                totalCases,
                totalExtraChargesBilled: totalExtraCharges,
                totalRevenuePerCase: totalCases > 0 ? (totalPackageRevenue + totalExtraCharges) / totalCases : 0,
                totalOverallRevenue: totalPackageRevenue + totalExtraCharges
            };
        }).sort((a, b) => b.totalExtraChargesBilled - a.totalExtraChargesBilled);

        return res.status(200).json(report);
    } catch (error) {
        console.error('Error generating package profitability report:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// 4. Surgeon Settlement Report
export const getSurgeonSettlementReport = async (req: Request, res: Response) => {
    try {
        const { doctorId, startDate, endDate } = req.query;
        if (!doctorId) return res.status(400).json({ error: 'doctorId is required' });

        const where: any = {
            doctorId: Number(doctorId),
        };
        
        if (startDate || endDate) {
            where.admission = {
                admittedAt: {}
            };
            if (startDate) where.admission.admittedAt.gte = new Date(startDate as string);
            if (endDate) {
                const end = new Date(endDate as string);
                end.setHours(23, 59, 59, 999);
                where.admission.admittedAt.lte = end;
            }
        }

        const teamRecords = await prisma.hmsSurgeryTeam.findMany({
            where,
            include: {
                admission: {
                    include: {
                        patient: { select: { firstName: true, lastName: true } },
                        surgeryPackage: { select: { name: true, surgeryType: true } },
                    }
                }
            },
            orderBy: {
                admission: {
                    admittedAt: 'asc'
                }
            }
        });

        // Map it back to the expected payload shape for the frontend
        const mappedRecords = teamRecords.map((t: any) => {
            // Re-run the Golden Formula logic to ensure the report always reflects the exact calculation
            // even if there were rounding issues in the past or missing fields
            const billingMetrics = calculateGoldenFormula(
                Number(t.admission.basePackagePrice || 0),
                Number(t.admission.consumablesAmount || 0),
                [{ role: t.role, doctorId: t.doctorId, percentageShare: Number(t.percentageShare) }] // mock team for their share
            );

            return {
                id: t.admissionId, // Using admission ID for 'mark paid' logic depending on frontend
                teamRecordId: t.id,
                admissionNumber: t.admission.admissionNumber,
                admittedAt: t.admission.admittedAt,
                patient: t.admission.patient,
                surgeryPackage: t.admission.surgeryPackage,
                basePackagePrice: Number(billingMetrics.basePackagePrice),
                consumablesAmount: Number(billingMetrics.consumablesAmount),
                hospitalFee: Number(billingMetrics.hospitalFee),
                surgeonShare: Number(t.feeAmount), // We use the saved DB exact cut, but the metrics hold the exact math if needed
                surgeonCommissionPaid: t.isPaid,
                role: t.role
            };
        });

        return res.status(200).json(mappedRecords);
    } catch (error) {
        console.error('Error generating surgeon report:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// 5. Toggle Surgeon Commission Paid Status
export const toggleSurgeonCommissionStatus = async (req: Request, res: Response) => {
    try {
        const { admissionIds, status } = req.body;
        if (!Array.isArray(admissionIds)) return res.status(400).json({ error: 'admissionIds must be an array' });

        // Update the team record instead of the admission record
        await prisma.hmsSurgeryTeam.updateMany({
            where: { id: { in: admissionIds.map(Number) } },
            data: { isPaid: Boolean(status) }
        });

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error('Error toggling commission status:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// 6. Insurance & Corporate Revenue (Aging Report)
export const getInsuranceRevenueReport = async (req: Request, res: Response) => {
    try {
        const admissions = await prisma.hmsAdmission.findMany({
            where: { billingMode: 'INSURANCE', externalPartyId: { not: null } },
            include: {
                externalParty: true,
                patient: true,
            },
            orderBy: { admittedAt: 'asc' }
        });

        // Map logic: group by company
        const report = admissions.map(adm => {
            const totalBilled = Number(adm.totalAmount);
            const totalPaid = Number(adm.totalPaid); // This is patient copay usually
            const netAmountDue = totalBilled - totalPaid;
            
            // Days outstanding
            const daysOutstanding = Math.floor((new Date().getTime() - adm.admittedAt.getTime()) / (1000 * 3600 * 24));

            return {
                id: adm.id,
                companyName: adm.externalParty?.name,
                patientName: `${adm.patient.firstName} ${adm.patient.lastName}`,
                admittedAt: adm.admittedAt,
                totalBilled,
                patientCopayment: totalPaid,
                netAmountDue,
                daysOutstanding
            };
        });

        return res.status(200).json(report);
    } catch (error) {
        console.error('Error generating insurance revenue report:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// 7. Daily Cashier Summary
export const getDailyCashierSummary = async (req: Request, res: Response) => {
    try {
        const { date, startDate, endDate } = req.query;
        let start = new Date();
        start.setHours(0, 0, 0, 0);
        let end = new Date();
        end.setHours(23, 59, 59, 999);

        // Support date range (startDate/endDate) or legacy single date
        if (startDate) {
            start = new Date(startDate as string);
            start.setHours(0, 0, 0, 0);
        } else if (date) {
            start = new Date(date as string);
            start.setHours(0, 0, 0, 0);
        }
        if (endDate) {
            end = new Date(endDate as string);
            end.setHours(23, 59, 59, 999);
        } else if (date) {
            end = new Date(date as string);
            end.setHours(23, 59, 59, 999);
        }

        const payments = await prisma.hmsAdmissionPayment.findMany({
            where: {
                createdAt: {
                    gte: start,
                    lte: end
                }
            },
            include: {
                admission: {
                    select: { patient: { select: { firstName: true, lastName: true } } }
                },
                collectedBy: { select: { username: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        const totals = { CASH: 0, CARD: 0, INSURANCE: 0 };
        const items = payments.map(p => {
            const amount = Number(p.amount);
            if (p.paymentMethod === 'CASH') totals.CASH += amount;
            if (p.paymentMethod === 'CARD') totals.CARD += amount;
            if (p.paymentMethod === 'INSURANCE') totals.INSURANCE += amount;
            
            return {
                id: p.id,
                patientName: `${p.admission.patient.firstName} ${p.admission.patient.lastName}`,
                purpose: p.note || 'Payment',
                method: p.paymentMethod,
                amount,
                collectedBy: p.collectedBy.username,
                time: p.createdAt
            };
        });

        return res.status(200).json({ totals, items });
    } catch (error) {
        console.error('Error generating daily cashier summary:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// 8. Occupancy & Resource Statistics
export const getOccupancyStatistics = async (req: Request, res: Response) => {
    try {
        const beds = await prisma.roomBed.findMany({
            include: {
                admissions: {
                    where: { status: 'ACTIVE' },
                    select: { id: true, admittedAt: true }
                }
            }
        });

        const departments: Record<string, { capacity: number, occupied: number, stays: number[] }> = {};

        beds.forEach(bed => {
            const ward = bed.ward;
            if (!departments[ward]) {
                departments[ward] = { capacity: 0, occupied: 0, stays: [] };
            }

            departments[ward].capacity += 1;
            
            if (bed.status === 'OCCUPIED' && bed.admissions.length > 0) {
                departments[ward].occupied += 1;
                const adm = bed.admissions[0];
                const days = Math.floor((new Date().getTime() - adm.admittedAt.getTime()) / (1000 * 3600 * 24));
                departments[ward].stays.push(days);
            }
        });

        const report = Object.keys(departments).map(ward => {
            const d = departments[ward];
            const avgStay = d.stays.length > 0 ? (d.stays.reduce((a, b) => a + b, 0) / d.stays.length) : 0;
            return {
                department: ward,
                capacity: d.capacity,
                occupied: d.occupied,
                occupancyPercentage: d.capacity > 0 ? (d.occupied / d.capacity) * 100 : 0,
                averageStay: avgStay
            };
        });

        return res.status(200).json(report);
    } catch (error) {
        console.error('Error generating occupancy statistics:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// 9. Doctor Revenue Report (Unified: Inpatient Services + Surgery Commissions)
export const getDoctorRevenueReport = async (req: Request, res: Response) => {
    try {
        const { doctorId, startDate, endDate } = req.query;

        // 1. Define common filters
        const dateFilter: any = {};
        if (startDate || endDate) {
            if (startDate) dateFilter.gte = new Date(startDate as string);
            if (endDate) {
                const end = new Date(endDate as string);
                end.setHours(23, 59, 59, 999);
                dateFilter.lte = end;
            }
        }

        // 2. Fetch Extra Charges (Services)
        const charges = await prisma.hmsExtraCharge.findMany({
            where: {
                isVoided: false,
                performerDoctorId: doctorId ? Number(doctorId) : { not: null },
                doctorRevenueAmount: { not: null },
                ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {})
            },
            include: {
                performerDoctor: { select: { id: true, name: true, specialization: true } },
                admission: { 
                    select: { 
                        admissionNumber: true, 
                        patient: { select: { firstName: true, lastName: true } } 
                    } 
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        // 3. Fetch Surgery Team records (Commissions)
        // Note: For surgeries, we filter by the date of admission
        const surgeryCommissions = await prisma.hmsSurgeryTeam.findMany({
            where: {
                doctorId: doctorId ? Number(doctorId) : undefined,
                admission: {
                    ...(Object.keys(dateFilter).length > 0 ? { admittedAt: dateFilter } : {})
                }
            },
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

        // 4. Group by doctor
        const groupings: Record<number, any> = {};

        // Process Extra Charges
        charges.forEach(c => {
            const dId = c.performerDoctorId!;
            if (!groupings[dId]) {
                groupings[dId] = {
                    doctor: c.performerDoctor,
                    totalServices: 0,
                    totalSurgeries: 0,
                    totalServiceEarnings: 0,
                    totalSurgeryEarnings: 0,
                    totalDoctorEarnings: 0,
                    items: [] // renaming 'details' to 'items' for consistency with combined view
                };
            }

            const revenue = Number(c.doctorRevenueAmount || 0);
            const price = Number(c.amount) * c.quantity;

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
                totalPrice: price,
                doctorShare: revenue
            });
        });

        // Process Surgery Commissions
        surgeryCommissions.forEach(s => {
            const dId = (s as any).doctorId;
            if (!groupings[dId]) {
                groupings[dId] = {
                    doctor: (s as any).doctor,
                    totalServices: 0,
                    totalSurgeries: 0,
                    totalServiceEarnings: 0,
                    totalSurgeryEarnings: 0,
                    totalDoctorEarnings: 0,
                    items: []
                };
            }

            const revenue = Number(s.feeAmount || 0);

            groupings[dId].totalSurgeries += 1;
            groupings[dId].totalSurgeryEarnings += revenue;
            groupings[dId].totalDoctorEarnings += revenue;
            groupings[dId].items.push({
                id: `surgery-${s.id}`,
                type: 'SURGERY',
                date: (s as any).admission.admittedAt,
                description: (s as any).admission.surgeryPackage?.name || 'Surgery',
                surgeryType: (s as any).admission.surgeryPackage?.surgeryType,
                admissionNumber: (s as any).admission.admissionNumber,
                patientName: `${(s as any).admission.patient.firstName} ${(s as any).admission.patient.lastName}`,
                role: s.role,
                doctorShare: revenue,
                isPaid: s.isPaid
            });
        });

        // Sort items by date within each group
        Object.values(groupings).forEach(g => {
            g.items.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
        });

        const report = Object.values(groupings);

        return res.status(200).json(report);
    } catch (error) {
        console.error('Error generating unified doctor revenue report:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
