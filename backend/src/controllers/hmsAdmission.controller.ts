import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';
import { calculateGoldenFormula } from '../services/surgeryBilling.service';
import { logAction } from '../services/audit.service';
import { Decimal } from '@prisma/client/runtime/library';

const createAdmissionSchema = z.object({
    // Inline patient info (find or create by phone)
    patientName: z.string().min(1),
    patientPhone: z.string().min(1),
    admissionTime: z.string().optional(), // ISO string, defaults to now
    // Existing fields
    admissionType: z.enum(['WARD', 'SURGERY', 'NURSERY']),
    billingMode: z.enum(['CASH', 'INSURANCE']),
    externalPartyId: z.number().optional().nullable(),
    coverageOverride: z.union([z.number(), z.string()]).transform(v => Number(v)).optional().nullable(),
    bedId: z.number().optional().nullable(),
    nightlyRate: z.union([z.number(), z.string()]).transform(v => Number(v)).optional().nullable(),
    surgeryPackageId: z.number().optional().nullable(),
    visitingDoctorId: z.number().optional().nullable(),
    doctorId: z.number().optional().nullable(), // regular doctor for WARD/NURSERY
    anesthesiologistId: z.number().optional().nullable(),
    team: z.array(z.object({
        doctorId: z.number(),
        role: z.string(),
        percentageShare: z.number(), // EGP value when shareType is FIXED
        shareType: z.enum(['PERCENT', 'FIXED']).optional().default('PERCENT')
    })).optional().default([]),
    surgeonFeeActual: z.union([z.number(), z.string()]).transform(v => Number(v)).optional().nullable(),
    consumablesAmount: z.union([z.number(), z.string()]).transform(v => Number(v)).optional().default(0),
    motherAdmissionId: z.number().optional().nullable(),
    notes: z.string().optional().nullable(),
    depositAmount: z.union([z.number(), z.string()]).transform(v => Number(v)).optional().default(0),
    depositMethod: z.enum(['CASH', 'CARD', 'INSURANCE']).optional().default('CASH')
});

// Helper to generate admission number
const generateAdmissionNumber = async () => {
    const year = new Date().getFullYear();
    const count = await prisma.hmsAdmission.count({
        where: {
            createdAt: {
                gte: new Date(`${year}-01-01T00:00:00.000Z`)
            }
        }
    });
    return `ADM-${year}-${String(count + 1).padStart(4, '0')}`;
};

export const createAdmission = async (req: Request, res: Response) => {
    try {
        const data = createAdmissionSchema.parse(req.body);
        const userId = req.user?.id;
        if (!userId) {
            console.error('Admission creation failed: No user ID in request');
            return res.status(401).json({ error: 'Unauthorized - No user ID found' });
        }

        // Verify user exists in DB (stale token check)
        try {
            const currentUser = await prisma.user.findUnique({ where: { id: userId } });
            if (!currentUser) {
                console.error(`Admission creation failed: User ID ${userId} from token does not exist in DB.`);
                return res.status(401).json({ error: 'Session expired or user not found. Please logout and login again.' });
            }
            console.log(`Creating admission for user: ${currentUser.username} (ID: ${userId})`);
        } catch (dbError) {
            console.error('Database error checking user existence:', dbError);
            return res.status(500).json({ error: 'Database error during user verification' });
        }

        // Find or create patient by phone
        const nameParts = data.patientName.trim().split(/\s+/);
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(' ') || '-';

        let patient = await prisma.patient.findFirst({
            where: { phone: data.patientPhone }
        });

        if (!patient) {
            // Auto-generate MRN
            const count = await prisma.patient.count();
            const mRN = `P-${String(count + 1).padStart(5, '0')}`;
            patient = await prisma.patient.create({
                data: {
                    firstName,
                    lastName,
                    phone: data.patientPhone,
                    mRN
                }
            });
        }

        let initialTotalAmount = 0;
        let basePackagePrice = 0;
        let hospitalFee = 0;
        let surgeonShare = 0;
        let anesthesiaShare = 0;
        let hospitalShareNet = 0;

        // Standardize optional ids (UI might send 0 or "")
        const bedId = data.bedId || null;
        const surgeryPackageId = data.surgeryPackageId || null;
        const visitingDoctorId = data.visitingDoctorId || null;
        const externalPartyId = data.externalPartyId || null;
        const motherAdmissionId = data.motherAdmissionId || null;

        // --- Validations ---
        if (bedId) {
            const bed = await prisma.roomBed.findUnique({ where: { id: bedId } });
            if (!bed) return res.status(400).json({ error: `Bed ID ${bedId} not found` });
            if (bed.status !== 'AVAILABLE') return res.status(400).json({ error: `Bed ${bed.roomNumber}-${bed.bedLabel} is not available (${bed.status})` });
        }

        if (visitingDoctorId) {
            const vd = await prisma.visitingDoctor.findUnique({ where: { id: visitingDoctorId } });
            if (!vd) return res.status(400).json({ error: `Visiting Doctor ID ${visitingDoctorId} not found` });
        }

        if (data.doctorId) {
            const doc = await prisma.doctor.findUnique({ where: { id: data.doctorId } });
            if (!doc) return res.status(400).json({ error: `Doctor ID ${data.doctorId} not found` });
        }

        if (data.anesthesiologistId) {
            const an = await prisma.doctor.findUnique({ where: { id: data.anesthesiologistId } });
            if (!an) return res.status(400).json({ error: `Anesthesiologist ID ${data.anesthesiologistId} not found` });
        }

        if (data.admissionType === 'SURGERY' && surgeryPackageId) {
            const pkg = await prisma.surgeryPackage.findUnique({ where: { id: surgeryPackageId } });
            if (pkg) {
                const billingResult = calculateGoldenFormula(Number(pkg.price), data.consumablesAmount, data.team);
                
                basePackagePrice = Number(billingResult.basePackagePrice);
                initialTotalAmount = Number(billingResult.grossTotal);
                hospitalFee = Number(billingResult.hospitalFee);
                surgeonShare = Number(billingResult.surgeonShare);
                anesthesiaShare = Number(billingResult.anesthesiaShare);
                hospitalShareNet = Number(billingResult.hospitalShareNet);
            }
        } else {
            // Fallback for ward logic if base package is missing
            if (data.surgeonFeeActual) {
                initialTotalAmount += data.surgeonFeeActual;
            }
        }

        // Apply external party discount to total amount
        if (externalPartyId) {
            let discountRate = 0;
            if (data.coverageOverride !== undefined && data.coverageOverride !== null) {
                // Manual override
                discountRate = data.coverageOverride;
            } else {
                const externalParty = await prisma.externalParty.findUnique({ where: { id: externalPartyId } });
                if (externalParty && externalParty.discountRate) {
                    discountRate = Number(externalParty.discountRate);
                }
            }
            if (discountRate > 0) {
                initialTotalAmount = initialTotalAmount * (1 - discountRate / 100);
            }
        }

        const admissionNumber = await generateAdmissionNumber();
        const admittedAt = data.admissionTime ? new Date(data.admissionTime) : new Date();

        const admission = await prisma.$transaction(async (tx) => {
            // 1. Create admission
            const newAdm = await tx.hmsAdmission.create({
                data: {
                    admissionNumber,
                    patientId: patient!.id,
                    admissionType: data.admissionType,
                    billingMode: data.billingMode,
                    externalPartyId,
                    coverageOverride: data.coverageOverride,
                    bedId,
                    nightlyRate: data.nightlyRate,
                    surgeryPackageId,
                    visitingDoctorId,
                    doctorId: data.doctorId || null,
                    anesthesiologistId: data.anesthesiologistId || null,
                    surgeonFeeActual: data.surgeonFeeActual,
                    basePackagePrice,
                    consumablesAmount: data.consumablesAmount,
                    hospitalFee,
                    surgeonShare,
                    anesthesiaShare,
                    hospitalShareNet,
                    motherAdmissionId,
                    notes: data.notes,
                    totalAmount: initialTotalAmount,
                    totalPaid: data.depositAmount,
                    admittedAt,
                    createdByUserId: userId
                }
            });

            // 2. Mark bed occupied if provided
            if (bedId) {
                await tx.roomBed.update({
                    where: { id: bedId },
                    data: { status: 'OCCUPIED' }
                });
            }

            // 3. Register surgery team if provided
            if (data.team && data.team.length > 0) {
                const billingResult = calculateGoldenFormula(basePackagePrice, data.consumablesAmount, data.team);
                await tx.hmsSurgeryTeam.createMany({
                    data: billingResult.teamShares.map(t => ({
                        admissionId: newAdm.id,
                        doctorId: t.doctorId,
                        role: t.role,
                        percentageShare: Number(t.percentageShare),
                        feeAmount: Number(t.feeAmount)
                    }))
                });
            } else if (data.admissionType === 'SURGERY' && (data.doctorId || data.anesthesiologistId)) {
                // Fallback for legacy creation: create team records from old fields
                const remainingBalance = basePackagePrice - hospitalFee;
                const legacyTeam = [];
                if (data.doctorId) {
                    legacyTeam.push({
                        admissionId: newAdm.id,
                        doctorId: data.doctorId,
                        role: 'PRIMARY_SURGEON',
                        percentageShare: 40,
                        feeAmount: (remainingBalance * 0.40)
                    });
                }
                if (data.anesthesiologistId) {
                    legacyTeam.push({
                        admissionId: newAdm.id,
                        doctorId: data.anesthesiologistId,
                        role: 'ANESTHESIOLOGIST',
                        percentageShare: 10,
                        feeAmount: (remainingBalance * 0.10)
                    });
                }
                if (legacyTeam.length > 0) {
                    await tx.hmsSurgeryTeam.createMany({ data: legacyTeam });
                }
            }

            // 4. Register deposit payment if > 0
            if (data.depositAmount > 0) {
                await tx.hmsAdmissionPayment.create({
                    data: {
                        admissionId: newAdm.id,
                        amount: data.depositAmount,
                        paymentMethod: data.depositMethod,
                        note: 'Initial Deposit',
                        collectedByUserId: userId
                    }
                });
            }

            return newAdm;
        });

        // Audit Log
        await logAction(userId, 'CREATE', 'HmsAdmission', admission.id, `Admitted patient: ${data.patientName} (${admission.admissionNumber})`, req.ip);

        return res.status(201).json({ ...admission, admissionNumber: admission.admissionNumber });
    } catch (error: any) {
        console.error('Error creating admission:', error);
        
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        
        // Handle Prisma Foreign Key Errors (P2003)
        if (error.code === 'P2003') {
            const field = error.meta?.field_name || 'unknown field';
            return res.status(400).json({ 
                error: `Foreign key constraint failed on ${field}. One of the referenced records (Doctor, Bed, Room, etc.) does not exist.`,
                details: error.meta
            });
        }

        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const getActiveAdmissions = async (req: Request, res: Response) => {
    try {
        const admissions = await prisma.hmsAdmission.findMany({
            where: { status: 'ACTIVE' },
            include: {
                patient: { select: { firstName: true, lastName: true, mRN: true } },
                bed: { select: { ward: true, roomNumber: true, bedLabel: true } },
                surgeryPackage: { select: { name: true } },
                doctor: { select: { name: true } },
                externalParty: { select: { name: true } }
            },
            orderBy: { admittedAt: 'desc' }
        });
        return res.status(200).json(admissions);
    } catch (error) {
        console.error('Error fetching active admissions:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const getAdmissionDetails = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

        const admission = await prisma.hmsAdmission.findUnique({
            where: { id },
            include: {
                patient: true,
                bed: true,
                surgeryPackage: true,
                visitingDoctor: true,
                doctor: true,
                externalParty: true,
                createdBy: { select: { username: true } },
                surgeryTeam: {
                    include: { doctor: { select: { name: true, specialization: true } } }
                },
                payments: {
                    include: { collectedBy: { select: { username: true } } },
                    orderBy: { createdAt: 'desc' }
                },
                extraCharges: {
                    include: { performerDoctor: { select: { id: true, name: true } } },
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!admission) return res.status(404).json({ error: 'Not found' });

        // Group extra charges by description / inventoryItemId
        const groupedChargesMap = new Map<string, any>();
        
        admission.extraCharges.forEach(charge => {
            if (charge.isVoided) return; // Skip voided charges from grouped summary

            // safely check for inventoryItemId
            const invId = (charge as any).inventoryItemId;
            // Use inventoryItemId as key if available, otherwise description
            const key = invId ? `inv_${invId}` : `desc_${charge.description}`;
            
            if (groupedChargesMap.has(key)) {
                const existing = groupedChargesMap.get(key);
                existing.quantity += charge.quantity;
                existing.totalAmount += (Number(charge.amount) * charge.quantity);
                existing.dates.push(charge.createdAt);
            } else {
                groupedChargesMap.set(key, {
                    description: charge.description,
                    inventoryItemId: invId,
                    unitAmount: Number(charge.amount),
                    quantity: charge.quantity,
                    totalAmount: Number(charge.amount) * charge.quantity,
                    dates: [charge.createdAt]
                });
            }
        });

        const groupedExtraCharges = Array.from(groupedChargesMap.values());

        // Calculate Stay Duration
        const dischargeDate = admission.dischargedAt || new Date();
        const stayDurationMs = dischargeDate.getTime() - new Date(admission.admittedAt).getTime();
        const stayDays = Math.ceil(stayDurationMs / (1000 * 60 * 60 * 24)) || 1;

        return res.status(200).json({
            ...admission,
            groupedExtraCharges,
            stayDays
        });
    } catch (error) {
        console.error('Error fetching admission details:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const dischargeAdmission = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

        const admission = await prisma.$transaction(async (tx) => {
            const adm = await tx.hmsAdmission.update({
                where: { id },
                data: {
                    status: 'DISCHARGED',
                    dischargedAt: new Date(),
                    isLocked: true
                }
            });

            if (adm.bedId) {
                await tx.roomBed.update({
                    where: { id: adm.bedId },
                    data: { status: 'NEEDS_CLEANING' }
                });
            }

            return adm;
        });

        // Audit Log
        const userId = (req as any).user?.id;
        if (userId) {
            await logAction(userId, 'UPDATE', 'HmsAdmission', id, `Discharged patient (ID: ${id})`, req.ip);
        }

        return res.status(200).json(admission);
    } catch (error) {
        console.error('Error discharging admission:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const getAdmissions = async (req: Request, res: Response) => {
    try {
        const { status, startDate, endDate, patientName } = req.query;

        const where: any = {};
        if (status) where.status = status;
        if (startDate || endDate) {
            where.admittedAt = {};
            if (startDate) where.admittedAt.gte = new Date(startDate as string);
            if (endDate) where.admittedAt.lte = new Date(endDate as string);
        }
        if (patientName) {
            where.patient = {
                OR: [
                    { firstName: { contains: patientName as string, mode: 'insensitive' } },
                    { lastName: { contains: patientName as string, mode: 'insensitive' } }
                ]
            };
        }

        const admissions = await prisma.hmsAdmission.findMany({
            where,
            include: {
                patient: { select: { firstName: true, lastName: true, mRN: true } },
                bed: { select: { ward: true, roomNumber: true, bedLabel: true } },
                surgeryPackage: { select: { name: true } },
                doctor: { select: { name: true } },
                visitingDoctor: { select: { name: true } },
                externalParty: { select: { name: true } }
            },
            orderBy: { admittedAt: 'desc' }
        });

        return res.status(200).json(admissions);
    } catch (error) {
        console.error('Error fetching admissions:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateSurgeryTeam = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

        const schema = z.object({
            team: z.array(z.object({
                doctorId: z.number(),
                role: z.string(),
                percentageShare: z.number(),
                shareType: z.enum(['PERCENT', 'FIXED']).optional().default('PERCENT')
            }))
        });

        const { team } = schema.parse(req.body);

        const admission = await prisma.hmsAdmission.findUnique({
            where: { id },
            include: { surgeryPackage: true }
        });

        if (!admission) return res.status(404).json({ error: 'Admission not found' });
        if (admission.isLocked) return res.status(400).json({ error: 'Admission is locked' });

        // Recalculate billing based on new team
        const basePrice = Number(admission.basePackagePrice || 0);
        const consumables = Number(admission.consumablesAmount || 0);
        const billingResult = calculateGoldenFormula(basePrice, consumables, team);

        const updatedAdmission = await prisma.$transaction(async (tx) => {
            // 1. Delete existing team
            await tx.hmsSurgeryTeam.deleteMany({ where: { admissionId: id } });

            // 2. Create new team records
            await tx.hmsSurgeryTeam.createMany({
                data: billingResult.teamShares.map(t => ({
                    admissionId: id,
                    doctorId: t.doctorId,
                    role: t.role,
                    percentageShare: Number(t.percentageShare),
                    feeAmount: Number(t.feeAmount)
                }))
            });

            // 3. Update admission financial summary
            return await tx.hmsAdmission.update({
                where: { id },
                data: {
                    hospitalFee: billingResult.hospitalFee,
                    surgeonShare: billingResult.surgeonShare,
                    anesthesiaShare: billingResult.anesthesiaShare,
                    hospitalShareNet: billingResult.hospitalShareNet,
                    // Re-calculate total amount (in case discount was applied it should stay applied to the new gross)
                    totalAmount: billingResult.grossTotal.mul(
                        admission.externalPartyId ? 
                        (new Decimal(1)).sub(new Decimal(Number(admission.coverageOverride || 0)).div(100)) : 
                        1
                    )
                }
            });
        });

        const userId = (req as any).user?.id;
        if (userId) {
            await logAction(userId, 'UPDATE', 'HmsAdmission', id, `Updated surgery team for ${admission.admissionNumber}`, req.ip);
        }

        return res.status(200).json(updatedAdmission);
    } catch (error: any) {
        console.error('Error updating surgery team:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};
