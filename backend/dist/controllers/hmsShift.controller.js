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
exports.listHandovers = exports.handoverShift = exports.getCurrentShift = exports.openShift = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const audit_service_1 = require("../services/audit.service");
const openShiftSchema = zod_1.z.object({
    initialBalance: zod_1.z.number().min(0).default(0),
    notes: zod_1.z.string().optional()
});
const handoverShiftSchema = zod_1.z.object({
    handedOverToId: zod_1.z.number().int(),
    notes: zod_1.z.string().optional()
});
const openShift = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.id;
        const data = openShiftSchema.parse(req.body);
        // Check for existing open shift
        const existingShift = yield prisma_1.prisma.hmsShift.findFirst({
            where: { userId, status: 'OPEN' }
        });
        if (existingShift) {
            return res.status(400).json({ error: 'You already have an open shift.' });
        }
        const shift = yield prisma_1.prisma.hmsShift.create({
            data: {
                userId,
                initialBalance: data.initialBalance,
                notes: data.notes,
                status: 'OPEN'
            }
        });
        yield (0, audit_service_1.logAction)(userId, 'CREATE', 'HmsShift', shift.id, `Opened shift with initial balance: ${data.initialBalance}`, req.ip);
        return res.status(201).json(shift);
    }
    catch (error) {
        console.error('Error opening shift:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.openShift = openShift;
const getCurrentShift = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.id;
        const shift = yield prisma_1.prisma.hmsShift.findFirst({
            where: { userId, status: 'OPEN' },
            include: { user: { select: { username: true } } }
        });
        if (!shift)
            return res.status(404).json({ error: 'No open shift found.' });
        // Calculate current collections for the shift duration
        const hmsPayments = yield prisma_1.prisma.hmsAdmissionPayment.aggregate({
            where: {
                collectedByUserId: userId,
                createdAt: { gte: shift.startTime }
            },
            _sum: { amount: true }
        });
        const outpatientPayments = yield prisma_1.prisma.paymentReceipt.aggregate({
            where: {
                collectedByUserId: userId,
                createdAt: { gte: shift.startTime }
            },
            _sum: { amount: true }
        });
        return res.status(200).json(Object.assign(Object.assign({}, shift), { currentTotalCollected: (Number(hmsPayments._sum.amount || 0) + Number(outpatientPayments._sum.amount || 0)) }));
    }
    catch (error) {
        console.error('Error fetching current shift:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getCurrentShift = getCurrentShift;
const handoverShift = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        const { handedOverToId, notes } = handoverShiftSchema.parse(req.body);
        const userId = req.user.id;
        const shift = yield prisma_1.prisma.hmsShift.findUnique({ where: { id } });
        if (!shift || shift.userId !== userId || shift.status !== 'OPEN') {
            return res.status(400).json({ error: 'Invalid shift or permission' });
        }
        // Calculate final totals for the shift including all payment types
        const [hmsCollections, outpatientCollections] = yield Promise.all([
            prisma_1.prisma.hmsAdmissionPayment.findMany({
                where: {
                    collectedByUserId: userId,
                    createdAt: { gte: shift.startTime }
                }
            }),
            prisma_1.prisma.paymentReceipt.findMany({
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
        const updatedShift = yield prisma_1.prisma.hmsShift.update({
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
        yield (0, audit_service_1.logAction)(userId, 'UPDATE', 'HmsShift', id, `Shift handed over to Accountant (ID: ${handedOverToId})`, req.ip);
        return res.status(200).json(updatedShift);
    }
    catch (error) {
        console.error('Error handing over shift:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.handoverShift = handoverShift;
const listHandovers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.id;
        // Accountants see shifts handed over to them
        const shifts = yield prisma_1.prisma.hmsShift.findMany({
            where: { handedOverToId: userId, status: 'HANDED_OVER' },
            include: { user: { select: { username: true } } },
            orderBy: { createdAt: 'desc' }
        });
        return res.status(200).json(shifts);
    }
    catch (error) {
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.listHandovers = listHandovers;
