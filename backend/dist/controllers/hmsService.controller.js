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
exports.voidServiceCharge = exports.getAdmissionCharges = exports.createServiceCharge = exports.calculateDoctorRevenueApi = exports.calculateDoctorRevenue = exports.deleteServiceRule = exports.updateServiceRule = exports.createServiceRule = exports.getServiceRules = exports.deleteHmsService = exports.updateHmsService = exports.createHmsService = exports.getHmsServices = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const createHmsServiceSchema = zod_1.z.object({
    name: zod_1.z.string(),
    category: zod_1.z.enum(['ACCOMMODATION', 'SERVICE', 'CONSUMABLE', 'OTHER']),
    basePrice: zod_1.z.number().min(0),
    isActive: zod_1.z.boolean().default(true)
});
const getHmsServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const services = yield prisma_1.prisma.hmsService.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' }
        });
        return res.status(200).json(services);
    }
    catch (error) {
        console.error('Error fetching HMS services:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getHmsServices = getHmsServices;
const createHmsService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = createHmsServiceSchema.parse(req.body);
        const service = yield prisma_1.prisma.hmsService.create({ data });
        return res.status(201).json(service);
    }
    catch (error) {
        console.error('Error creating HMS service:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createHmsService = createHmsService;
const updateHmsService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        const data = createHmsServiceSchema.partial().parse(req.body);
        const service = yield prisma_1.prisma.hmsService.update({
            where: { id },
            data
        });
        return res.status(200).json(service);
    }
    catch (error) {
        console.error('Error updating HMS service:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateHmsService = updateHmsService;
const deleteHmsService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        // Logical delete
        yield prisma_1.prisma.hmsService.update({
            where: { id },
            data: { isActive: false }
        });
        return res.status(200).json({ success: true });
    }
    catch (error) {
        console.error('Error deleting HMS service:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.deleteHmsService = deleteHmsService;
// ─── HMS Service Doctor Rules CRUD ──────────────────────────────────────────
const serviceRuleSchema = zod_1.z.object({
    doctorId: zod_1.z.number().int().positive(),
    revenueType: zod_1.z.enum(['FIXED', 'PERCENTAGE']),
    amount: zod_1.z.number().min(0),
});
const getServiceRules = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const serviceId = parseInt(req.params.serviceId);
        if (isNaN(serviceId))
            return res.status(400).json({ error: 'Invalid service ID' });
        const rules = yield prisma_1.prisma.hmsServiceDoctorRule.findMany({
            where: { hmsServiceId: serviceId },
            include: { doctor: { select: { id: true, name: true, specialization: true } } },
            orderBy: { doctor: { name: 'asc' } }
        });
        return res.status(200).json(rules);
    }
    catch (error) {
        console.error('Error fetching service rules:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getServiceRules = getServiceRules;
const createServiceRule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const serviceId = parseInt(req.params.serviceId);
        if (isNaN(serviceId))
            return res.status(400).json({ error: 'Invalid service ID' });
        const data = serviceRuleSchema.parse(req.body);
        const rule = yield prisma_1.prisma.hmsServiceDoctorRule.create({
            data: Object.assign(Object.assign({}, data), { hmsServiceId: serviceId }),
            include: { doctor: { select: { name: true } } }
        });
        return res.status(201).json(rule);
    }
    catch (error) {
        console.error('Error creating service rule:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        // Handle unique constraint
        if (error.code === 'P2002')
            return res.status(400).json({ error: 'A rule for this doctor and service already exists' });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createServiceRule = createServiceRule;
const updateServiceRule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        const data = serviceRuleSchema.partial().parse(req.body);
        const rule = yield prisma_1.prisma.hmsServiceDoctorRule.update({
            where: { id },
            data,
            include: { doctor: { select: { name: true } } }
        });
        return res.status(200).json(rule);
    }
    catch (error) {
        console.error('Error updating service rule:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateServiceRule = updateServiceRule;
const deleteServiceRule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        yield prisma_1.prisma.hmsServiceDoctorRule.delete({ where: { id } });
        return res.status(200).json({ success: true });
    }
    catch (error) {
        console.error('Error deleting service rule:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.deleteServiceRule = deleteServiceRule;
const calculateDoctorRevenue = (calculation) => __awaiter(void 0, void 0, void 0, function* () {
    // 1. Get doctor's revenue rule for this service
    const rule = yield prisma_1.prisma.hmsServiceDoctorRule.findUnique({
        where: {
            doctorId_hmsServiceId: {
                doctorId: calculation.doctorId,
                hmsServiceId: calculation.serviceId
            }
        }
    });
    if (!rule) {
        return 0; // No revenue rule defined
    }
    const totalServicePrice = calculation.servicePrice * calculation.quantity;
    if (rule.revenueType === 'FIXED') {
        return parseFloat(rule.amount.toString());
    }
    else {
        // PERCENTAGE
        return totalServicePrice * (parseFloat(rule.amount.toString()) / 100);
    }
});
exports.calculateDoctorRevenue = calculateDoctorRevenue;
// API endpoint for revenue calculation
const calculateDoctorRevenueApi = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { serviceId, doctorId, servicePrice, quantity } = req.body;
        const revenue = yield (0, exports.calculateDoctorRevenue)({
            serviceId: parseInt(serviceId),
            doctorId: parseInt(doctorId),
            servicePrice: parseFloat(servicePrice),
            quantity: parseInt(quantity)
        });
        return res.status(200).json({ revenue });
    }
    catch (error) {
        console.error('Error calculating doctor revenue:', error);
        return res.status(400).json({ error: error.message });
    }
});
exports.calculateDoctorRevenueApi = calculateDoctorRevenueApi;
// ─── Service Charge Recording ─────────────────────────────────────────────────
const createChargeSchema = zod_1.z.object({
    hmsServiceId: zod_1.z.number().int().positive(),
    performerDoctorId: zod_1.z.number().int().positive(),
    quantity: zod_1.z.number().int().min(1).default(1),
    notes: zod_1.z.string().optional()
});
const createServiceCharge = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const admissionId = parseInt(req.params.admissionId);
        if (isNaN(admissionId))
            return res.status(400).json({ error: 'Invalid admission ID' });
        const { hmsServiceId, performerDoctorId, quantity = 1, notes } = createChargeSchema.parse(req.body);
        // Validate admission exists and is active
        const admission = yield prisma_1.prisma.hmsAdmission.findFirstOrThrow({
            where: {
                id: admissionId,
                status: 'ACTIVE'
            }
        });
        // Get service details
        const service = yield prisma_1.prisma.hmsService.findUniqueOrThrow({
            where: { id: hmsServiceId, isActive: true }
        });
        // Calculate doctor's revenue
        const doctorRevenue = yield (0, exports.calculateDoctorRevenue)({
            serviceId: hmsServiceId,
            doctorId: performerDoctorId,
            servicePrice: parseFloat(service.basePrice.toString()),
            quantity
        });
        // Create charge record (transactional)
        const charge = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const newCharge = yield tx.hmsExtraCharge.create({
                data: {
                    admissionId,
                    description: service.name,
                    amount: service.basePrice,
                    quantity,
                    category: service.category,
                    hmsServiceId,
                    performerDoctorId,
                    doctorRevenueAmount: doctorRevenue,
                    chargedByUserId: req.user.id
                },
                include: {
                    performerDoctor: {
                        select: { id: true, name: true }
                    }
                }
            });
            // Update admission total
            yield tx.hmsAdmission.update({
                where: { id: admissionId },
                data: {
                    totalAmount: {
                        increment: parseFloat(service.basePrice.toString()) * quantity
                    }
                }
            });
            return newCharge;
        }));
        return res.status(201).json(charge);
    }
    catch (error) {
        console.error('Error creating service charge:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(400).json({ error: error.message });
    }
});
exports.createServiceCharge = createServiceCharge;
const getAdmissionCharges = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const admissionId = parseInt(req.params.admissionId);
        if (isNaN(admissionId))
            return res.status(400).json({ error: 'Invalid admission ID' });
        const charges = yield prisma_1.prisma.hmsExtraCharge.findMany({
            where: {
                admissionId,
                isVoided: false
            },
            include: {
                performerDoctor: {
                    select: { id: true, name: true, specialization: true }
                },
                hmsService: {
                    select: { id: true, name: true, category: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        return res.status(200).json(charges);
    }
    catch (error) {
        console.error('Error fetching admission charges:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAdmissionCharges = getAdmissionCharges;
const voidServiceCharge = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const chargeId = parseInt(req.params.chargeId);
        if (isNaN(chargeId))
            return res.status(400).json({ error: 'Invalid charge ID' });
        const { voidReason } = zod_1.z.object({ voidReason: zod_1.z.string().min(1) }).parse(req.body);
        const charge = yield prisma_1.prisma.hmsExtraCharge.findUniqueOrThrow({
            where: { id: chargeId }
        });
        if (charge.isVoided) {
            return res.status(400).json({ error: 'Charge is already voided' });
        }
        // Void the charge (transactional)
        const result = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const voidedCharge = yield tx.hmsExtraCharge.update({
                where: { id: chargeId },
                data: {
                    isVoided: true,
                    voidedAt: new Date(),
                    voidReason
                }
            });
            // Update admission total
            yield tx.hmsAdmission.update({
                where: { id: charge.admissionId },
                data: {
                    totalAmount: {
                        decrement: parseFloat(charge.amount.toString()) * charge.quantity
                    }
                }
            });
            return voidedCharge;
        }));
        return res.status(200).json({ success: true, charge: result });
    }
    catch (error) {
        console.error('Error voiding service charge:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(400).json({ error: error.message });
    }
});
exports.voidServiceCharge = voidServiceCharge;
