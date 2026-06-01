import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';
import { logAction } from '../services/audit.service';

const openShiftSchema = z.object({
    initialBalance: z.number().min(0).default(0),
    notes: z.string().optional()
});

const handoverShiftSchema = z.object({
    handedOverToId: z.number().int(),
    notes: z.string().optional()
});

export const openShift = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const data = openShiftSchema.parse(req.body);

        // Check for existing open shift
        const existingShift = await prisma.hmsShift.findFirst({
            where: { userId, status: 'OPEN' }
        });

        if (existingShift) {
            return res.status(400).json({ error: 'You already have an open shift.' });
        }

        const shift = await prisma.hmsShift.create({
            data: {
                userId,
                initialBalance: data.initialBalance,
                notes: data.notes,
                status: 'OPEN'
            }
        });

        await logAction(userId, 'CREATE', 'HmsShift', shift.id, `Opened shift with initial balance: ${data.initialBalance}`, req.ip);

        return res.status(201).json(shift);
    } catch (error) {
        console.error('Error opening shift:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const getCurrentShift = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const shift = await prisma.hmsShift.findFirst({
            where: { userId, status: 'OPEN' },
            include: { user: { select: { username: true } } }
        });

        if (!shift) return res.status(404).json({ error: 'No open shift found.' });

        // Calculate current collections for the shift duration
        const hmsPayments = await prisma.hmsAdmissionPayment.aggregate({
            where: {
                collectedByUserId: userId,
                createdAt: { gte: shift.startTime }
            },
            _sum: { amount: true }
        });

        const outpatientPayments = await prisma.paymentReceipt.aggregate({
            where: {
                collectedByUserId: userId,
                createdAt: { gte: shift.startTime }
            },
            _sum: { amount: true }
        });

        return res.status(200).json({
            ...shift,
            currentTotalCollected: (Number(hmsPayments._sum.amount || 0) + Number(outpatientPayments._sum.amount || 0))
        });
    } catch (error) {
        console.error('Error fetching current shift:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const handoverShift = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const { handedOverToId, notes } = handoverShiftSchema.parse(req.body);
        const userId = (req as any).user.id;

        const shift = await prisma.hmsShift.findUnique({ where: { id } });
        if (!shift || shift.userId !== userId || shift.status !== 'OPEN') {
            return res.status(400).json({ error: 'Invalid shift or permission' });
        }

        // Calculate final totals for the shift including all payment types
        const [hmsCollections, outpatientCollections] = await Promise.all([
            prisma.hmsAdmissionPayment.findMany({
                where: {
                    collectedByUserId: userId,
                    createdAt: { gte: shift.startTime }
                }
            }),
            prisma.paymentReceipt.findMany({
                where: {
                    collectedByUserId: userId,
                    createdAt: { gte: shift.startTime }
                }
            })
        ]);

        const allPayments = [
            ...hmsCollections.map(p => ({ amount: Number(p.amount), method: p.paymentMethod })),
            ...outpatientCollections.map(p => ({ amount: Number(p.amount), method: p.paymentMethod }))
        ];

        const cashCollected = allPayments
            .filter(p => p.method === 'CASH')
            .reduce((acc, p) => acc + p.amount, 0);
        
        const cardCollected = allPayments
            .filter(p => p.method === 'CARD')
            .reduce((acc, p) => acc + p.amount, 0);
            
        const insuranceCollected = allPayments
            .filter(p => p.method === 'INSURANCE')
            .reduce((acc, p) => acc + p.amount, 0);

        const updatedShift = await prisma.hmsShift.update({
            where: { id },
            data: {
                endTime: new Date(),
                status: 'HANDED_OVER',
                handedOverToId,
                cashCollected,
                cardCollected,
                insuranceCollected,
                notes: notes ? `${shift.notes || ''} | Handover: ${notes}` : shift.notes
            }
        });

        await logAction(userId, 'UPDATE', 'HmsShift', id, `Shift handed over to Accountant (ID: ${handedOverToId})`, req.ip);

        return res.status(200).json(updatedShift);
    } catch (error) {
        console.error('Error handing over shift:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const listHandovers = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        // Accountants see shifts handed over to them
        const shifts = await prisma.hmsShift.findMany({
            where: { handedOverToId: userId, status: 'HANDED_OVER' },
            include: { user: { select: { username: true } } },
            orderBy: { createdAt: 'desc' }
        });
        return res.status(200).json(shifts);
    } catch (error) {
        return res.status(500).json({ error: 'Internal server error' });
    }
};
