import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const externalPartySchema = z.object({
    name: z.string().min(1, 'Name is required'),
    discountRate: z.number().min(0).max(100),
});

export const getExternalParties = async (req: Request, res: Response) => {
    try {
        const parties = await prisma.externalParty.findMany({
            orderBy: { name: 'asc' },
        });
        return res.json(parties);
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch external parties' });
    }
};

export const createExternalParty = async (req: Request, res: Response) => {
    try {
        const data = externalPartySchema.parse(req.body);

        const party = await prisma.externalParty.create({
            data: {
                name: data.name,
                discountRate: data.discountRate,
            },
        });

        return res.status(201).json(party);
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        // Check for unique constraint violation
        if (error.code === 'P2002') {
            return res.status(409).json({ error: 'External party with this name already exists' });
        }
        return res.status(500).json({ error: 'Failed to create external party' });
    }
};

export const updateExternalParty = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const data = externalPartySchema.parse(req.body);

        const party = await prisma.externalParty.update({
            where: { id: parseInt(id as string) },
            data: {
                name: data.name,
                discountRate: data.discountRate,
            },
        });

        return res.json(party);
    } catch (error: any) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'External party not found' });
        }
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        return res.status(500).json({ error: 'Failed to update external party' });
    }
};

export const deleteExternalParty = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.externalParty.delete({
            where: { id: parseInt(id as string) },
        });
        return res.status(204).send();
    } catch (error: any) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'External party not found' });
        }
        return res.status(500).json({ error: 'Failed to delete external party' });
    }
};
