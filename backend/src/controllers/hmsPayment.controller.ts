import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';
import { consumeItem } from '../services/inventory.service';
import { logAction } from '../services/audit.service';

const createPaymentSchema = z.object({
    amount: z.number().min(0.01),
    paymentMethod: z.enum(['CASH', 'CARD', 'INSURANCE']),
    note: z.string().optional()
});

export const addPayment = async (req: Request, res: Response) => {
    try {
        const admissionId = parseInt(req.params.id as string);
        const userId = req.user?.id;

        if (isNaN(admissionId)) return res.status(400).json({ error: 'Invalid admission ID' });
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const data = createPaymentSchema.parse(req.body);

        const result = await prisma.$transaction(async (tx) => {
            const payment = await tx.hmsAdmissionPayment.create({
                data: {
                    admissionId,
                    amount: data.amount,
                    paymentMethod: data.paymentMethod,
                    note: data.note,
                    collectedByUserId: userId
                }
            });

            const admission = await tx.hmsAdmission.update({
                where: { id: admissionId },
                data: {
                    totalPaid: { increment: data.amount }
                }
            });

            return { payment, admission };
        });

        return res.status(201).json(result);
    } catch (error: any) {
        console.error('Error adding payment:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

const createExtraChargeSchema = z.object({
    description: z.string(),
    amount: z.number().min(0),
    quantity: z.number().int().min(1).default(1),
    inventoryItemId: z.number().optional(),
    hmsServiceId: z.number().optional(),
    category: z.enum(['ACCOMMODATION', 'SERVICE', 'CONSUMABLE', 'OTHER']).default('OTHER')
});

export const addExtraCharge = async (req: Request, res: Response) => {
    try {
        const admissionId = parseInt(req.params.id as string);
        const userId = req.user?.id;

        if (isNaN(admissionId)) return res.status(400).json({ error: 'Invalid admission ID' });
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const data = createExtraChargeSchema.parse(req.body);

        const result = await prisma.$transaction(async (tx) => {
            const adm = await tx.hmsAdmission.findUnique({
                where: { id: admissionId },
                select: { admissionNumber: true, isLocked: true }
            });

            if (!adm) throw new Error('Admission not found');
            if (adm.isLocked) throw new Error('Cannot add charges to a locked admission');

            // 1. If it's an inventory item, deduct stock first (FEFO)
            if (data.inventoryItemId) {
                await consumeItem(
                    data.inventoryItemId,
                    data.quantity,
                    userId,
                    adm.admissionNumber,
                    `Charged to patient: ${data.description}`,
                    tx
                );
            }

            // 2. Create the charge record
            const charge = await tx.hmsExtraCharge.create({
                data: {
                    admissionId,
                    description: data.description,
                    amount: data.amount,
                    quantity: data.quantity,
                    category: data.category as any,
                    chargedByUserId: userId,
                    inventoryItemId: data.inventoryItemId,
                    hmsServiceId: data.hmsServiceId,
                    isAutomatic: false
                }
            });

            const totalCharge = Number(data.amount) * data.quantity;

            // 3. Update admission total
            const admission = await tx.hmsAdmission.update({
                where: { id: admissionId },
                data: {
                    totalAmount: { increment: totalCharge }
                }
            });

            return { charge, admission };
        });

        return res.status(201).json(result);
    } catch (error: any) {
        console.error('Error adding extra charge:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateExtraCharge = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid charge ID' });

        const data = z.object({
            quantity: z.number().int().min(1),
            amount: z.number().min(0).optional(),
            description: z.string().optional()
        }).parse(req.body);

        const result = await prisma.$transaction(async (tx) => {
            const oldCharge = await tx.hmsExtraCharge.findUnique({
                where: { id },
                include: { admission: true }
            });

            if (!oldCharge) throw new Error('Charge not found');
            if (oldCharge.admission.isLocked) throw new Error('Admission is locked');

            const oldTotal = Number(oldCharge.amount) * oldCharge.quantity;
            const newAmount = data.amount ?? Number(oldCharge.amount);
            const newTotal = newAmount * data.quantity;
            const diff = newTotal - oldTotal;

            // Update the charge
            const updatedCharge = await tx.hmsExtraCharge.update({
                where: { id },
                data: {
                    quantity: data.quantity,
                    amount: newAmount,
                    description: data.description ?? oldCharge.description
                }
            });

            // Update admission total
            await tx.hmsAdmission.update({
                where: { id: oldCharge.admissionId },
                data: { totalAmount: { increment: diff } }
            });

            // Note: Inventory sync for quantity changes is complex and skipped for now
            // as it requires knowing which batches were used. User is advised to delete/re-add for inventory items.

            // Audit the change
            await logAction(
                (req as any).user.id,
                'UPDATE',
                'HmsExtraCharge',
                id,
                `Updated charge: ${oldCharge.description}`,
                req.ip,
                oldCharge,
                updatedCharge
            );

            return updatedCharge;
        });

        return res.status(200).json(result);
    } catch (error: any) {
        console.error('Error updating extra charge:', error);
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
};

export const deleteExtraCharge = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid charge ID' });

        const result = await prisma.$transaction(async (tx) => {
            const charge = await tx.hmsExtraCharge.findUnique({
                where: { id },
                include: { admission: true }
            });

            if (!charge) throw new Error('Charge not found');
            if (charge.admission.isLocked) throw new Error('Admission is locked');

            const total = Number(charge.amount) * charge.quantity;

            // 1. Delete charge
            await tx.hmsExtraCharge.delete({ where: { id } });

            // 2. Update admission total
            await tx.hmsAdmission.update({
                where: { id: charge.admissionId },
                data: { totalAmount: { decrement: total } }
            });

            // Audit the deletion
            await logAction(
                (req as any).user.id,
                'DELETE',
                'HmsExtraCharge',
                id,
                `Deleted charge: ${charge.description}`,
                req.ip,
                charge,
                null
            );

            return { success: true };
        });

        return res.status(200).json(result);
    } catch (error: any) {
        console.error('Error deleting extra charge:', error);
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
};
