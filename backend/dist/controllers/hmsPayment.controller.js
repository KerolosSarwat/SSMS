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
exports.deleteExtraCharge = exports.updateExtraCharge = exports.addExtraCharge = exports.addPayment = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const inventory_service_1 = require("../services/inventory.service");
const audit_service_1 = require("../services/audit.service");
const createPaymentSchema = zod_1.z.object({
    amount: zod_1.z.number().min(0.01),
    paymentMethod: zod_1.z.enum(['CASH', 'CARD', 'INSURANCE']),
    note: zod_1.z.string().optional()
});
const addPayment = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const admissionId = parseInt(req.params.id);
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (isNaN(admissionId))
            return res.status(400).json({ error: 'Invalid admission ID' });
        if (!userId)
            return res.status(401).json({ error: 'Unauthorized' });
        const data = createPaymentSchema.parse(req.body);
        const result = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const payment = yield tx.hmsAdmissionPayment.create({
                data: {
                    admissionId,
                    amount: data.amount,
                    paymentMethod: data.paymentMethod,
                    note: data.note,
                    collectedByUserId: userId
                }
            });
            const admission = yield tx.hmsAdmission.update({
                where: { id: admissionId },
                data: {
                    totalPaid: { increment: data.amount }
                }
            });
            return { payment, admission };
        }));
        return res.status(201).json(result);
    }
    catch (error) {
        console.error('Error adding payment:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.addPayment = addPayment;
const createExtraChargeSchema = zod_1.z.object({
    description: zod_1.z.string(),
    amount: zod_1.z.number().min(0),
    quantity: zod_1.z.number().int().min(1).default(1),
    inventoryItemId: zod_1.z.number().optional(),
    hmsServiceId: zod_1.z.number().optional(),
    category: zod_1.z.enum(['ACCOMMODATION', 'SERVICE', 'CONSUMABLE', 'OTHER']).default('OTHER')
});
const addExtraCharge = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const admissionId = parseInt(req.params.id);
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (isNaN(admissionId))
            return res.status(400).json({ error: 'Invalid admission ID' });
        if (!userId)
            return res.status(401).json({ error: 'Unauthorized' });
        const data = createExtraChargeSchema.parse(req.body);
        const result = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const adm = yield tx.hmsAdmission.findUnique({
                where: { id: admissionId },
                select: { admissionNumber: true, isLocked: true }
            });
            if (!adm)
                throw new Error('Admission not found');
            if (adm.isLocked)
                throw new Error('Cannot add charges to a locked admission');
            // 1. If it's an inventory item, deduct stock first (FEFO)
            if (data.inventoryItemId) {
                yield (0, inventory_service_1.consumeItem)(data.inventoryItemId, data.quantity, userId, adm.admissionNumber, `Charged to patient: ${data.description}`, tx);
            }
            // 2. Create the charge record
            const charge = yield tx.hmsExtraCharge.create({
                data: {
                    admissionId,
                    description: data.description,
                    amount: data.amount,
                    quantity: data.quantity,
                    category: data.category,
                    chargedByUserId: userId,
                    inventoryItemId: data.inventoryItemId,
                    hmsServiceId: data.hmsServiceId,
                    isAutomatic: false
                }
            });
            const totalCharge = Number(data.amount) * data.quantity;
            // 3. Update admission total
            const admission = yield tx.hmsAdmission.update({
                where: { id: admissionId },
                data: {
                    totalAmount: { increment: totalCharge }
                }
            });
            return { charge, admission };
        }));
        return res.status(201).json(result);
    }
    catch (error) {
        console.error('Error adding extra charge:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.addExtraCharge = addExtraCharge;
const updateExtraCharge = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid charge ID' });
        const data = zod_1.z.object({
            quantity: zod_1.z.number().int().min(1),
            amount: zod_1.z.number().min(0).optional(),
            description: zod_1.z.string().optional()
        }).parse(req.body);
        const result = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b;
            const oldCharge = yield tx.hmsExtraCharge.findUnique({
                where: { id },
                include: { admission: true }
            });
            if (!oldCharge)
                throw new Error('Charge not found');
            if (oldCharge.admission.isLocked)
                throw new Error('Admission is locked');
            const oldTotal = Number(oldCharge.amount) * oldCharge.quantity;
            const newAmount = (_a = data.amount) !== null && _a !== void 0 ? _a : Number(oldCharge.amount);
            const newTotal = newAmount * data.quantity;
            const diff = newTotal - oldTotal;
            // Update the charge
            const updatedCharge = yield tx.hmsExtraCharge.update({
                where: { id },
                data: {
                    quantity: data.quantity,
                    amount: newAmount,
                    description: (_b = data.description) !== null && _b !== void 0 ? _b : oldCharge.description
                }
            });
            // Update admission total
            yield tx.hmsAdmission.update({
                where: { id: oldCharge.admissionId },
                data: { totalAmount: { increment: diff } }
            });
            // Note: Inventory sync for quantity changes is complex and skipped for now
            // as it requires knowing which batches were used. User is advised to delete/re-add for inventory items.
            // Audit the change
            yield (0, audit_service_1.logAction)(req.user.id, 'UPDATE', 'HmsExtraCharge', id, `Updated charge: ${oldCharge.description}`, req.ip, oldCharge, updatedCharge);
            return updatedCharge;
        }));
        return res.status(200).json(result);
    }
    catch (error) {
        console.error('Error updating extra charge:', error);
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
});
exports.updateExtraCharge = updateExtraCharge;
const deleteExtraCharge = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid charge ID' });
        const result = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const charge = yield tx.hmsExtraCharge.findUnique({
                where: { id },
                include: { admission: true }
            });
            if (!charge)
                throw new Error('Charge not found');
            if (charge.admission.isLocked)
                throw new Error('Admission is locked');
            const total = Number(charge.amount) * charge.quantity;
            // 1. Delete charge
            yield tx.hmsExtraCharge.delete({ where: { id } });
            // 2. Update admission total
            yield tx.hmsAdmission.update({
                where: { id: charge.admissionId },
                data: { totalAmount: { decrement: total } }
            });
            // Audit the deletion
            yield (0, audit_service_1.logAction)(req.user.id, 'DELETE', 'HmsExtraCharge', id, `Deleted charge: ${charge.description}`, req.ip, charge, null);
            return { success: true };
        }));
        return res.status(200).json(result);
    }
    catch (error) {
        console.error('Error deleting extra charge:', error);
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
});
exports.deleteExtraCharge = deleteExtraCharge;
