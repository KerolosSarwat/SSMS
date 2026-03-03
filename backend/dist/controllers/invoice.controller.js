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
exports.collectPayment = exports.getPartiallyPaidInvoices = exports.updateInvoice = exports.getInvoices = exports.createInvoice = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const createInvoiceSchema = zod_1.z.object({
    appointmentId: zod_1.z.number(),
    amount: zod_1.z.number().positive(),
    paymentMethod: zod_1.z.enum(['CASH', 'CARD', 'INSURANCE']).optional(),
    status: zod_1.z.enum(['PENDING', 'PAID', 'PARTIALLY_PAID', 'CANCELLED', 'REFUNDED']).default('PENDING'),
    paidAmount: zod_1.z.number().min(0).optional()
});
const updateStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['PENDING', 'PAID', 'PARTIALLY_PAID', 'CANCELLED', 'REFUNDED']),
    paymentMethod: zod_1.z.enum(['CASH', 'CARD', 'INSURANCE']).optional(),
    paidAmount: zod_1.z.number().min(0).optional()
});
const createInvoice = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { appointmentId, amount, paymentMethod, status, paidAmount } = createInvoiceSchema.parse(req.body);
        const appointment = yield prisma_1.prisma.appointment.findUnique({
            where: { id: appointmentId },
            include: { invoice: true }
        });
        if (!appointment)
            return res.status(404).json({ error: "Appointment not found" });
        if (appointment.invoice)
            return res.status(409).json({ error: "Invoice already exists for this appointment" });
        const patient = yield prisma_1.prisma.patient.findUnique({
            where: { id: appointment.patientId },
            include: { externalParty: true }
        });
        let finalAmount = amount;
        let discountApplied = 0;
        let discountRate = 0;
        if (patient === null || patient === void 0 ? void 0 : patient.externalParty) {
            discountRate = Number(patient.externalParty.discountRate);
            discountApplied = (amount * discountRate) / 100;
            finalAmount = amount - discountApplied;
        }
        let actualPaidAmount = paidAmount || 0;
        if (status === 'PAID') {
            actualPaidAmount = finalAmount;
        }
        const result = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const invoice = yield tx.invoice.create({
                data: {
                    appointmentId,
                    patientId: appointment.patientId,
                    amount: finalAmount,
                    paidAmount: actualPaidAmount,
                    status: status,
                    paymentMethod: paymentMethod
                }
            });
            if (actualPaidAmount > 0) {
                yield tx.paymentReceipt.create({
                    data: {
                        invoiceId: invoice.id,
                        amount: actualPaidAmount,
                        paymentMethod: paymentMethod || 'CASH',
                        collectedByUserId: req.user.id
                    }
                });
            }
            return invoice;
        }));
        return res.status(201).json(Object.assign(Object.assign({}, result), { originalAmount: amount, discountRate, discountAmount: discountApplied, externalParty: (_a = patient === null || patient === void 0 ? void 0 : patient.externalParty) === null || _a === void 0 ? void 0 : _a.name }));
    }
    catch (error) {
        return res.status(400).json({ error: error.message || "Failed to create invoice" });
    }
});
exports.createInvoice = createInvoice;
const getInvoices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const invoices = yield prisma_1.prisma.invoice.findMany({
            include: {
                patient: { select: { firstName: true, lastName: true, mRN: true } },
                appointment: { select: { startTime: true, status: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        return res.json(invoices);
    }
    catch (error) {
        return res.status(500).json({ error: "Failed to fetch invoices" });
    }
});
exports.getInvoices = getInvoices;
const updateInvoice = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { status, paymentMethod, paidAmount } = updateStatusSchema.parse(req.body);
        const updateData = {
            status: status,
            paymentMethod: paymentMethod
        };
        if (paidAmount !== undefined) {
            updateData.paidAmount = paidAmount;
        }
        const invoice = yield prisma_1.prisma.invoice.update({
            where: { id: parseInt(id) },
            data: updateData
        });
        return res.json(invoice);
    }
    catch (error) {
        return res.status(400).json({ error: "Update failed" });
    }
});
exports.updateInvoice = updateInvoice;
// Get all partially paid invoices (for installment collection page)
const getPartiallyPaidInvoices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { search } = req.query;
        const where = {
            status: 'PARTIALLY_PAID',
        };
        if (search) {
            const searchTerm = search;
            const searchWords = searchTerm.trim().split(/\s+/).filter(word => word.length > 0);
            if (searchWords.length > 0) {
                where.AND = searchWords.map(word => ({
                    OR: [
                        {
                            patient: {
                                OR: [
                                    { firstName: { contains: word, mode: 'insensitive' } },
                                    { lastName: { contains: word, mode: 'insensitive' } },
                                    { mRN: { contains: word, mode: 'insensitive' } }
                                ],
                            },
                        },
                        {
                            appointment: {
                                reservationNumber: { contains: word, mode: 'insensitive' },
                            },
                        },
                    ]
                }));
            }
        }
        const invoices = yield prisma_1.prisma.invoice.findMany({
            where,
            include: {
                patient: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        mRN: true,
                        phone: true,
                        externalParty: {
                            select: { name: true, discountRate: true }
                        },
                    },
                },
                appointment: {
                    select: {
                        id: true,
                        reservationNumber: true,
                        startTime: true,
                        status: true,
                        doctor: { select: { id: true, name: true } },
                        clinic: { select: { id: true, name: true } },
                        services: {
                            include: {
                                service: { select: { id: true, name: true, price: true } },
                            },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return res.json(invoices);
    }
    catch (error) {
        console.error('Get partially paid invoices error:', error);
        return res.status(500).json({ error: 'Failed to fetch partially paid invoices' });
    }
});
exports.getPartiallyPaidInvoices = getPartiallyPaidInvoices;
// Collect payment on an existing invoice
const collectPaymentSchema = zod_1.z.object({
    amount: zod_1.z.number().positive('Payment amount must be positive'),
});
const collectPayment = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const invoiceId = parseInt(req.params.id);
        if (isNaN(invoiceId)) {
            return res.status(400).json({ error: 'Invalid invoice ID' });
        }
        const { amount } = collectPaymentSchema.parse(req.body);
        const invoice = yield prisma_1.prisma.invoice.findUnique({
            where: { id: invoiceId },
        });
        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' });
        }
        if (invoice.status !== 'PARTIALLY_PAID' && invoice.status !== 'PENDING') {
            return res.status(400).json({ error: 'Invoice is not eligible for payment collection' });
        }
        const currentPaid = Number(invoice.paidAmount);
        const totalAmount = Number(invoice.amount);
        const remaining = totalAmount - currentPaid;
        if (amount > remaining + 0.01) {
            return res.status(400).json({ error: `Payment amount exceeds remaining balance of ${remaining.toFixed(2)}` });
        }
        const newPaidAmount = currentPaid + amount;
        const newStatus = newPaidAmount >= totalAmount ? 'PAID' : 'PARTIALLY_PAID';
        // Using a transaction to ensure both Invoice and PaymentReceipt are updated together
        const [updatedInvoice] = yield prisma_1.prisma.$transaction([
            prisma_1.prisma.invoice.update({
                where: { id: invoiceId },
                data: {
                    paidAmount: newPaidAmount,
                    status: newStatus,
                    paymentMethod: 'CASH',
                },
                include: {
                    patient: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            mRN: true,
                            phone: true,
                            externalParty: {
                                select: { name: true, discountRate: true }
                            },
                        },
                    },
                    appointment: {
                        select: {
                            id: true,
                            reservationNumber: true,
                            startTime: true,
                            status: true,
                            queueNumber: true,
                            doctor: { select: { id: true, name: true } },
                            clinic: { select: { id: true, name: true } },
                            services: {
                                include: {
                                    service: { select: { id: true, name: true, price: true } },
                                },
                            },
                        },
                    },
                },
            }),
            prisma_1.prisma.paymentReceipt.create({
                data: {
                    invoiceId: invoiceId,
                    amount: amount,
                    paymentMethod: 'CASH',
                    collectedByUserId: req.user.id,
                }
            })
        ]);
        return res.json(Object.assign(Object.assign({}, updatedInvoice), { previousPaidAmount: currentPaid, thisPayment: amount, newRemainingBalance: totalAmount - newPaidAmount, collectedBy: ((_a = req.user) === null || _a === void 0 ? void 0 : _a.username) || 'Unknown', collectedAt: new Date().toISOString() }));
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Collect payment error:', error);
        return res.status(500).json({ error: 'Failed to collect payment' });
    }
});
exports.collectPayment = collectPayment;
