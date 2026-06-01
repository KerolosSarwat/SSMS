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
exports.voidCharge = exports.getCharges = exports.addCharge = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const audit_service_1 = require("../services/audit.service");
// ─── Validation Schemas ─────────────────────────────────────────────────────
const addChargeSchema = zod_1.z.object({
    hmsServiceId: zod_1.z.number().int().positive(),
    performerDoctorId: zod_1.z.number().int().positive().optional().nullable(),
    quantity: zod_1.z.number().int().min(1).default(1),
    priceOverride: zod_1.z.union([zod_1.z.number(), zod_1.z.string()]).transform(v => Number(v)).optional().nullable(),
    note: zod_1.z.string().optional().nullable(),
});
const voidChargeSchema = zod_1.z.object({
    reason: zod_1.z.string().min(1, 'Void reason is required'),
});
// ─── Helper: Calculate Doctor Revenue ───────────────────────────────────────
function calcDoctorRevenue(hmsServiceId, performerDoctorId, unitPrice, quantity) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!performerDoctorId)
            return null;
        const rule = yield prisma_1.prisma.hmsServiceDoctorRule.findUnique({
            where: { doctorId_hmsServiceId: { doctorId: performerDoctorId, hmsServiceId } }
        });
        if (!rule)
            return null;
        const ruleAmount = Number(rule.amount);
        if (rule.revenueType === 'PERCENTAGE') {
            return Math.round(unitPrice * quantity * (ruleAmount / 100) * 100) / 100;
        }
        else {
            // FIXED: rule.amount is the fixed fee per unit
            return Math.round(ruleAmount * quantity * 100) / 100;
        }
    });
}
// ─── POST /hms/admissions/:id/charges ───────────────────────────────────────
// Add a service charge to an active admission
const addCharge = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const admissionId = parseInt(req.params.id);
        if (isNaN(admissionId))
            return res.status(400).json({ error: 'Invalid admission ID' });
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId)
            return res.status(401).json({ error: 'Unauthorized' });
        const data = addChargeSchema.parse(req.body);
        // 1. Verify admission is active
        const admission = yield prisma_1.prisma.hmsAdmission.findUnique({
            where: { id: admissionId },
            select: { id: true, status: true, admissionNumber: true, isLocked: true }
        });
        if (!admission)
            return res.status(404).json({ error: 'Admission not found' });
        if (admission.status !== 'ACTIVE')
            return res.status(400).json({ error: 'Cannot add charges to a non-active admission' });
        if (admission.isLocked)
            return res.status(400).json({ error: 'Admission is locked' });
        // 2. Fetch service details
        const service = yield prisma_1.prisma.hmsService.findUnique({
            where: { id: data.hmsServiceId },
            select: { id: true, name: true, basePrice: true, category: true, isActive: true }
        });
        if (!service || !service.isActive)
            return res.status(404).json({ error: 'HMS Service not found or inactive' });
        const unitPrice = data.priceOverride !== undefined && data.priceOverride !== null
            ? data.priceOverride
            : Number(service.basePrice);
        // 3. Calculate doctor revenue snapshot
        const doctorRevenueAmount = yield calcDoctorRevenue(data.hmsServiceId, data.performerDoctorId, unitPrice, data.quantity);
        // 4. Transactionally create the charge and update the admission total
        const charge = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            var _a;
            const newCharge = yield tx.hmsExtraCharge.create({
                data: {
                    admissionId,
                    description: service.name,
                    amount: unitPrice,
                    quantity: data.quantity,
                    category: service.category,
                    isCommissionable: true,
                    chargedByUserId: userId,
                    hmsServiceId: data.hmsServiceId,
                    performerDoctorId: (_a = data.performerDoctorId) !== null && _a !== void 0 ? _a : null,
                    doctorRevenueAmount: doctorRevenueAmount !== null && doctorRevenueAmount !== void 0 ? doctorRevenueAmount : null,
                    isVoided: false,
                },
                include: {
                    performerDoctor: { select: { id: true, name: true } },
                    hmsService: { select: { id: true, name: true, category: true } },
                }
            });
            // Update admission running total
            yield tx.hmsAdmission.update({
                where: { id: admissionId },
                data: { totalAmount: { increment: unitPrice * data.quantity } }
            });
            return newCharge;
        }));
        yield (0, audit_service_1.logAction)(userId, 'CREATE', 'HmsExtraCharge', charge.id, `Added charge: ${service.name} x${data.quantity} @ ${unitPrice} to admission ${admission.admissionNumber}`, req.ip);
        return res.status(201).json(charge);
    }
    catch (error) {
        console.error('Error adding charge:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.addCharge = addCharge;
// ─── GET /hms/admissions/:id/charges ────────────────────────────────────────
// List all charges for an admission (including voided, flagged)
const getCharges = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const admissionId = parseInt(req.params.id);
        if (isNaN(admissionId))
            return res.status(400).json({ error: 'Invalid admission ID' });
        const charges = yield prisma_1.prisma.hmsExtraCharge.findMany({
            where: { admissionId },
            include: {
                performerDoctor: { select: { id: true, name: true, specialization: true } },
                hmsService: { select: { id: true, name: true, category: true } },
            },
            orderBy: { createdAt: 'desc' }
        });
        return res.status(200).json(charges);
    }
    catch (error) {
        console.error('Error fetching charges:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getCharges = getCharges;
// ─── POST /hms/admissions/:id/charges/:chargeId/void ────────────────────────
// Void a charge (immutable ledger — mark, don't delete)
const voidCharge = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const admissionId = parseInt(req.params.id);
        const chargeId = parseInt(req.params.chargeId);
        if (isNaN(admissionId) || isNaN(chargeId))
            return res.status(400).json({ error: 'Invalid ID' });
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId)
            return res.status(401).json({ error: 'Unauthorized' });
        const { reason } = voidChargeSchema.parse(req.body);
        // Fetch the charge
        const charge = yield prisma_1.prisma.hmsExtraCharge.findFirst({
            where: { id: chargeId, admissionId },
            select: { id: true, isVoided: true, amount: true, quantity: true, description: true, isAutomatic: true }
        });
        if (!charge)
            return res.status(404).json({ error: 'Charge not found' });
        if (charge.isVoided)
            return res.status(400).json({ error: 'Charge is already voided' });
        if (charge.isAutomatic)
            return res.status(400).json({ error: 'Automatic charges cannot be manually voided' });
        const reversalAmount = Number(charge.amount) * charge.quantity;
        const updated = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            // Mark charge voided
            const voided = yield tx.hmsExtraCharge.update({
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
            yield tx.hmsAdmission.update({
                where: { id: admissionId },
                data: { totalAmount: { decrement: reversalAmount } }
            });
            return voided;
        }));
        yield (0, audit_service_1.logAction)(userId, 'VOID', 'HmsExtraCharge', chargeId, `Voided charge: ${charge.description} (ID ${chargeId}). Reason: ${reason}`, req.ip);
        return res.status(200).json(updated);
    }
    catch (error) {
        console.error('Error voiding charge:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.voidCharge = voidCharge;
