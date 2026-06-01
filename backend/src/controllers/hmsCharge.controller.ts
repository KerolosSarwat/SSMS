import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';
import { logAction } from '../services/audit.service';

// ─── Validation Schemas ─────────────────────────────────────────────────────

const addChargeSchema = z.object({
    hmsServiceId: z.number().int().positive(),
    performerDoctorId: z.number().int().positive().optional().nullable(),
    quantity: z.number().int().min(1).default(1),
    priceOverride: z.union([z.number(), z.string()]).transform(v => Number(v)).optional().nullable(),
    note: z.string().optional().nullable(),
});

const voidChargeSchema = z.object({
    reason: z.string().min(1, 'Void reason is required'),
});

// ─── Helper: Calculate Doctor Revenue ───────────────────────────────────────

async function calcDoctorRevenue(
    hmsServiceId: number,
    performerDoctorId: number | null | undefined,
    unitPrice: number,
    quantity: number
): Promise<number | null> {
    if (!performerDoctorId) return null;

    const rule = await prisma.hmsServiceDoctorRule.findUnique({
        where: { doctorId_hmsServiceId: { doctorId: performerDoctorId, hmsServiceId } }
    });

    if (!rule) return null;

    const ruleAmount = Number(rule.amount);
    if (rule.revenueType === 'PERCENTAGE') {
        return Math.round(unitPrice * quantity * (ruleAmount / 100) * 100) / 100;
    } else {
        // FIXED: rule.amount is the fixed fee per unit
        return Math.round(ruleAmount * quantity * 100) / 100;
    }
}

// ─── POST /hms/admissions/:id/charges ───────────────────────────────────────
// Add a service charge to an active admission

export const addCharge = async (req: Request, res: Response) => {
    try {
        const admissionId = parseInt(req.params.id as string);
        if (isNaN(admissionId)) return res.status(400).json({ error: 'Invalid admission ID' });

        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const data = addChargeSchema.parse(req.body);

        // 1. Verify admission is active
        const admission = await prisma.hmsAdmission.findUnique({
            where: { id: admissionId },
            select: { id: true, status: true, admissionNumber: true, isLocked: true }
        });
        if (!admission) return res.status(404).json({ error: 'Admission not found' });
        if (admission.status !== 'ACTIVE') return res.status(400).json({ error: 'Cannot add charges to a non-active admission' });
        if (admission.isLocked) return res.status(400).json({ error: 'Admission is locked' });

        // 2. Fetch service details
        const service = await prisma.hmsService.findUnique({
            where: { id: data.hmsServiceId },
            select: { id: true, name: true, basePrice: true, category: true, isActive: true }
        });
        if (!service || !service.isActive) return res.status(404).json({ error: 'HMS Service not found or inactive' });

        const unitPrice = data.priceOverride !== undefined && data.priceOverride !== null
            ? data.priceOverride
            : Number(service.basePrice);

        // 3. Calculate doctor revenue snapshot
        const doctorRevenueAmount = await calcDoctorRevenue(
            data.hmsServiceId,
            data.performerDoctorId,
            unitPrice,
            data.quantity
        );

        // 4. Transactionally create the charge and update the admission total
        const charge = await prisma.$transaction(async (tx) => {
            const newCharge = await tx.hmsExtraCharge.create({
                data: {
                    admissionId,
                    description: service.name,
                    amount: unitPrice,
                    quantity: data.quantity,
                    category: service.category as any,
                    isCommissionable: true,
                    chargedByUserId: userId,
                    hmsServiceId: data.hmsServiceId,
                    performerDoctorId: data.performerDoctorId ?? null,
                    doctorRevenueAmount: doctorRevenueAmount ?? null,
                    isVoided: false,
                },
                include: {
                    performerDoctor: { select: { id: true, name: true } },
                    hmsService: { select: { id: true, name: true, category: true } },
                }
            });

            // Update admission running total
            await tx.hmsAdmission.update({
                where: { id: admissionId },
                data: { totalAmount: { increment: unitPrice * data.quantity } }
            });

            return newCharge;
        });

        await logAction(userId, 'CREATE', 'HmsExtraCharge', charge.id,
            `Added charge: ${service.name} x${data.quantity} @ ${unitPrice} to admission ${admission.admissionNumber}`, req.ip);

        return res.status(201).json(charge);
    } catch (error: any) {
        console.error('Error adding charge:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── GET /hms/admissions/:id/charges ────────────────────────────────────────
// List all charges for an admission (including voided, flagged)

export const getCharges = async (req: Request, res: Response) => {
    try {
        const admissionId = parseInt(req.params.id as string);
        if (isNaN(admissionId)) return res.status(400).json({ error: 'Invalid admission ID' });

        const charges = await prisma.hmsExtraCharge.findMany({
            where: { admissionId },
            include: {
                performerDoctor: { select: { id: true, name: true, specialization: true } },
                hmsService: { select: { id: true, name: true, category: true } },
            },
            orderBy: { createdAt: 'desc' }
        });

        return res.status(200).json(charges);
    } catch (error) {
        console.error('Error fetching charges:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── POST /hms/admissions/:id/charges/:chargeId/void ────────────────────────
// Void a charge (immutable ledger — mark, don't delete)

export const voidCharge = async (req: Request, res: Response) => {
    try {
        const admissionId = parseInt(req.params.id as string);
        const chargeId = parseInt(req.params.chargeId as string);
        if (isNaN(admissionId) || isNaN(chargeId)) return res.status(400).json({ error: 'Invalid ID' });

        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const { reason } = voidChargeSchema.parse(req.body);

        // Fetch the charge
        const charge = await prisma.hmsExtraCharge.findFirst({
            where: { id: chargeId, admissionId },
            select: { id: true, isVoided: true, amount: true, quantity: true, description: true, isAutomatic: true }
        });
        if (!charge) return res.status(404).json({ error: 'Charge not found' });
        if (charge.isVoided) return res.status(400).json({ error: 'Charge is already voided' });
        if (charge.isAutomatic) return res.status(400).json({ error: 'Automatic charges cannot be manually voided' });

        const reversalAmount = Number(charge.amount) * charge.quantity;

        const updated = await prisma.$transaction(async (tx) => {
            // Mark charge voided
            const voided = await tx.hmsExtraCharge.update({
                where: { id: chargeId },
                data: {
                    isVoided: true,
                    voidedAt: new Date(),
                    voidReason: reason,
                },
                include: {
                    performerDoctor: { select: { id: true, name: true } },
                    hmsService: { select: { id: true, name: true } },
                }
            });

            // Reverse the admission running total
            await tx.hmsAdmission.update({
                where: { id: admissionId },
                data: { totalAmount: { decrement: reversalAmount } }
            });

            return voided;
        });

        await logAction(userId, 'VOID', 'HmsExtraCharge', chargeId,
            `Voided charge: ${charge.description} (ID ${chargeId}). Reason: ${reason}`, req.ip);

        return res.status(200).json(updated);
    } catch (error: any) {
        console.error('Error voiding charge:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};
