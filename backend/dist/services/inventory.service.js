"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.consumeItem = exports.addStock = void 0;
const prisma_1 = require("../lib/prisma");
const client_1 = require("@prisma/client");
/**
 * Adds stock to the inventory for a specific item.
 * Creates a new batch or updates an existing one, and logs the transaction.
 */
const addStock = (itemId, batchNumber, expiryDate, quantity, userId, notes) => __awaiter(void 0, void 0, void 0, function* () {
    return yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // 1. Create or Update Batch
        const batch = yield tx.inventoryBatch.upsert({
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
        yield tx.inventoryTransaction.create({
            data: {
                itemId,
                batchId: batch.id,
                type: client_1.TransactionType.IN,
                quantity,
                userId,
                notes,
            },
        });
        return batch;
    }));
});
exports.addStock = addStock;
/**
 * Consumes stock from inventory using FEFO (First-Expiry-First-Out).
 * Skips expired batches.
 * Logs OUT transactions for each batch consumed.
 */
const consumeItem = (itemId, requestedQuantity, userId, referenceId, notes, existingTx // Optional transaction client
) => __awaiter(void 0, void 0, void 0, function* () {
    const execute = (tx) => __awaiter(void 0, void 0, void 0, function* () {
        // 1. Get available non-expired batches ordered by expiry date (FEFO)
        const now = new Date();
        const batches = yield tx.inventoryBatch.findMany({
            where: {
                itemId,
                stockLevel: { gt: 0 },
                expiryDate: { gte: now }, // FEFO Rule: No expired items
            },
            orderBy: {
                expiryDate: 'asc',
            },
        });
        const totalAvailable = batches.reduce((acc, b) => acc + b.stockLevel, 0);
        if (totalAvailable < requestedQuantity) {
            throw new Error(`Insufficient stock for item ID ${itemId}. Requested: ${requestedQuantity}, Available: ${totalAvailable}`);
        }
        let remainingToConsume = requestedQuantity;
        const result = [];
        for (const batch of batches) {
            if (remainingToConsume <= 0)
                break;
            const consumeAmount = Math.min(batch.stockLevel, remainingToConsume);
            // Deduct from batch
            yield tx.inventoryBatch.update({
                where: { id: batch.id },
                data: {
                    stockLevel: { decrement: consumeAmount },
                },
            });
            // Log Transaction
            const transaction = yield tx.inventoryTransaction.create({
                data: {
                    itemId,
                    batchId: batch.id,
                    type: client_1.TransactionType.OUT,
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
    });
    if (existingTx) {
        return yield execute(existingTx);
    }
    else {
        return yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            return yield execute(tx);
        }));
    }
});
exports.consumeItem = consumeItem;
