import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';
import { InvoiceStatus, PaymentMethod } from '@prisma/client';

const createInvoiceSchema = z.object({
    appointmentId: z.number(),
    amount: z.number().positive(),
    paymentMethod: z.enum(['CASH', 'CARD', 'INSURANCE']).optional(),
    status: z.enum(['PENDING', 'PAID', 'PARTIALLY_PAID', 'CANCELLED', 'REFUNDED']).default('PENDING'),
    paidAmount: z.number().min(0).optional()
});

const updateStatusSchema = z.object({
    status: z.enum(['PENDING', 'PAID', 'PARTIALLY_PAID', 'CANCELLED', 'REFUNDED']),
    paymentMethod: z.enum(['CASH', 'CARD', 'INSURANCE']).optional(),
    paidAmount: z.number().min(0).optional()
});

export const createInvoice = async (req: Request, res: Response) => {
    try {
        const { appointmentId, amount, paymentMethod, status, paidAmount } = createInvoiceSchema.parse(req.body);

        const appointment = await prisma.appointment.findUnique({
            where: { id: appointmentId },
            include: { invoice: true }
        });

        if (!appointment) return res.status(404).json({ error: "Appointment not found" });
        if (appointment.invoice) return res.status(409).json({ error: "Invoice already exists for this appointment" });

        const patient = await prisma.patient.findUnique({
            where: { id: appointment.patientId },
            include: { externalParty: true }
        });

        let finalAmount = amount;
        let discountApplied = 0;
        let discountRate = 0;

        if (patient?.externalParty) {
            discountRate = Number(patient.externalParty.discountRate);
            discountApplied = (amount * discountRate) / 100;
            finalAmount = amount - discountApplied;
        }

        let actualPaidAmount = paidAmount || 0;
        if (status === 'PAID') {
            actualPaidAmount = finalAmount;
        }

        const result = await prisma.$transaction(async (tx) => {
            const invoice = await tx.invoice.create({
                data: {
                    appointmentId,
                    patientId: appointment.patientId,
                    amount: finalAmount,
                    paidAmount: actualPaidAmount,
                    status: status as InvoiceStatus,
                    paymentMethod: paymentMethod as PaymentMethod | undefined
                }
            });

            if (actualPaidAmount > 0) {
                await tx.paymentReceipt.create({
                    data: {
                        invoiceId: invoice.id,
                        amount: actualPaidAmount,
                        paymentMethod: (paymentMethod as PaymentMethod) || 'CASH',
                        collectedByUserId: req.user!.id
                    }
                });
            }

            return invoice;
        });

        return res.status(201).json({
            ...result,
            originalAmount: amount,
            discountRate,
            discountAmount: discountApplied,
            externalParty: patient?.externalParty?.name
        });
    } catch (error: any) {
        return res.status(400).json({ error: error.message || "Failed to create invoice" });
    }
};

export const getInvoices = async (req: Request, res: Response) => {
    try {
        const invoices = await prisma.invoice.findMany({
            include: {
                patient: { select: { firstName: true, lastName: true, mRN: true } },
                appointment: { select: { startTime: true, status: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        return res.json(invoices);
    } catch (error) {
        return res.status(500).json({ error: "Failed to fetch invoices" });
    }
};

export const updateInvoice = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status, paymentMethod, paidAmount } = updateStatusSchema.parse(req.body);

        const updateData: any = {
            status: status as InvoiceStatus,
            paymentMethod: paymentMethod as PaymentMethod | null
        };

        if (paidAmount !== undefined) {
            updateData.paidAmount = paidAmount;
        }

        const invoice = await prisma.invoice.update({
            where: { id: parseInt(id as string) },
            data: updateData
        });

        return res.json(invoice);
    } catch (error: any) {
        return res.status(400).json({ error: "Update failed" });
    }
}

// Get all partially paid invoices (for installment collection page)
export const getPartiallyPaidInvoices = async (req: Request, res: Response) => {
    try {
        const { search } = req.query;

        const where: any = {
            status: 'PARTIALLY_PAID' as InvoiceStatus,
        };

        if (search) {
            const searchTerm = search as string;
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

        const invoices = await prisma.invoice.findMany({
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
    } catch (error) {
        console.error('Get partially paid invoices error:', error);
        return res.status(500).json({ error: 'Failed to fetch partially paid invoices' });
    }
};

// Collect payment on an existing invoice
const collectPaymentSchema = z.object({
    amount: z.number().positive('Payment amount must be positive'),
});

export const collectPayment = async (req: Request, res: Response) => {
    try {
        const invoiceId = parseInt(req.params.id as string);
        if (isNaN(invoiceId)) {
            return res.status(400).json({ error: 'Invalid invoice ID' });
        }

        const { amount } = collectPaymentSchema.parse(req.body);

        const invoice = await prisma.invoice.findUnique({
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
        const newStatus: InvoiceStatus = newPaidAmount >= totalAmount ? 'PAID' : 'PARTIALLY_PAID';

        // Using a transaction to ensure both Invoice and PaymentReceipt are updated together
        const [updatedInvoice] = await prisma.$transaction([
            prisma.invoice.update({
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
            prisma.paymentReceipt.create({
                data: {
                    invoiceId: invoiceId,
                    amount: amount,
                    paymentMethod: 'CASH',
                    collectedByUserId: req.user!.id,
                }
            })
        ]);

        return res.json({
            ...updatedInvoice,
            previousPaidAmount: currentPaid,
            thisPayment: amount,
            newRemainingBalance: totalAmount - newPaidAmount,
            collectedBy: req.user?.username || 'Unknown',
            collectedAt: new Date().toISOString(),
        });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Collect payment error:', error);
        return res.status(500).json({ error: 'Failed to collect payment' });
    }
};
