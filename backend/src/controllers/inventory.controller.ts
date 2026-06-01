import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';
import { addStock } from '../services/inventory.service';
import { logAction } from '../services/audit.service';

const createItemSchema = z.object({
    name: z.string(),
    category: z.enum(['MEDICATION', 'SUPPLY', 'CONSUMABLE', 'OTHER']),
    unit: z.enum(['BOX', 'PIECE', 'VIAL', 'AMP', 'TABLET', 'BOTTLE', 'PACK', 'TUBE']),
    costPrice: z.number().min(0),
    sellingPrice: z.number().min(0),
    description: z.string().optional(),
    reorderLevel: z.number().int().min(0).optional()
});

const addStockSchema = z.object({
    batchNumber: z.string(),
    expiryDate: z.string().transform(str => new Date(str)),
    quantity: z.number().int().min(1),
    notes: z.string().optional()
});

export const createInventoryItem = async (req: Request, res: Response) => {
    try {
        const data = createItemSchema.parse(req.body);
        const item = await prisma.inventoryItem.create({
            data
        });

        // Audit Log
        const userId = (req as any).user?.id;
        if (userId) {
            await logAction(userId, 'CREATE', 'InventoryItem', item.id, `Created item: ${item.name}`, req.ip);
        }

        return res.status(201).json(item);
    } catch (error: any) {
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
};

export const listInventoryItems = async (req: Request, res: Response) => {
    try {
        const items = await prisma.inventoryItem.findMany({
            include: {
                batches: {
                    where: {
                        stockLevel: { gt: 0 },
                        expiryDate: { gte: new Date() }
                    }
                }
            }
        });
        
        // Calculate total stock per item
        const result = items.map((item: any) => ({
            ...item,
            totalStock: item.batches.reduce((sum: number, b: any) => sum + b.stockLevel, 0)
        }));

        return res.json(result);
    } catch (error: any) {
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
};

export const addStockToItem = async (req: Request, res: Response) => {
    try {
        const itemId = parseInt(req.params.id as string);
        const userId = (req as any).user?.id;
        
        if (isNaN(itemId)) return res.status(400).json({ error: 'Invalid item ID' });
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const data = addStockSchema.parse(req.body);

        const batch = await addStock(
            itemId,
            data.batchNumber,
            data.expiryDate,
            data.quantity,
            userId,
            data.notes
        );

        // Audit Log
        await logAction(userId, 'UPDATE', 'InventoryItem', itemId, `Added stock: ${data.quantity} (Batch: ${data.batchNumber})`, req.ip);

        return res.status(201).json(batch);
    } catch (error: any) {
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
};
