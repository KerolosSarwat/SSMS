import { prisma } from '../lib/prisma';
import { TransactionType } from '@prisma/client';

/**
 * Adds stock to the inventory for a specific item.
 * Creates a new batch or updates an existing one, and logs the transaction.
 */
export const addStock = async (
    itemId: number,
    batchNumber: string,
    expiryDate: Date,
    quantity: number,
    userId: number,
    notes?: string
) => {
    return await prisma.$transaction(async (tx) => {
        // 1. Create or Update Batch
        const batch = await tx.inventoryBatch.upsert({
            where: {
                itemId_batchNumber: {
                    itemId,
                    batchNumber,
                },
            },
            update: {
                stockLevel: { increment: quantity },
                expiryDate, // Update if changed
            },
            create: {
                itemId,
                batchNumber,
                expiryDate,
                stockLevel: quantity,
            },
        });

        // 2. Log Transaction
        await tx.inventoryTransaction.create({
            data: {
                itemId,
                batchId: batch.id,
                type: TransactionType.IN,
                quantity,
                userId,
                notes,
            },
        });

        return batch;
    });
};

/**
 * Consumes stock from inventory using FEFO (First-Expiry-First-Out).
 * Skips expired batches.
 * Logs OUT transactions for each batch consumed.
 */
export const consumeItem = async (
    itemId: number,
    requestedQuantity: number,
    userId: number,
    referenceId?: string,
    notes?: string,
    existingTx?: any // Optional transaction client
) => {
    const execute = async (tx: any) => {
        // 1. Get available non-expired batches ordered by expiry date (FEFO)
        const now = new Date();
        const batches = await tx.inventoryBatch.findMany({
            where: {
                itemId,
                stockLevel: { gt: 0 },
                expiryDate: { gte: now }, // FEFO Rule: No expired items
            },
            orderBy: {
                expiryDate: 'asc',
            },
        });

        const totalAvailable = batches.reduce((acc: number, b: any) => acc + b.stockLevel, 0);
        if (totalAvailable < requestedQuantity) {
            throw new Error(`Insufficient stock for item ID ${itemId}. Requested: ${requestedQuantity}, Available: ${totalAvailable}`);
        }

        let remainingToConsume = requestedQuantity;
        const result = [];

        for (const batch of batches) {
            if (remainingToConsume <= 0) break;

            const consumeAmount = Math.min(batch.stockLevel, remainingToConsume);
            
            // Deduct from batch
            await tx.inventoryBatch.update({
                where: { id: batch.id },
                data: {
                    stockLevel: { decrement: consumeAmount },
                },
            });

            // Log Transaction
            const transaction = await tx.inventoryTransaction.create({
                data: {
                    itemId,
                    batchId: batch.id,
                    type: TransactionType.OUT,
                    quantity: consumeAmount,
                    userId,
                    referenceId,
                    notes: notes || `Consumed for ${referenceId}`,
                },
            });

            result.push({
                batchId: batch.id,
                consumedQuantity: consumeAmount,
                transactionId: transaction.id
            });

            remainingToConsume -= consumeAmount;
        }

        return result;
    };

    if (existingTx) {
        return await execute(existingTx);
    } else {
        return await prisma.$transaction(async (tx) => {
            return await execute(tx);
        });
    }
};
