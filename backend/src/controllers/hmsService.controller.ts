import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const createHmsServiceSchema = z.object({
    name: z.string(),
    category: z.enum(['ACCOMMODATION', 'SERVICE', 'CONSUMABLE', 'OTHER']),
    basePrice: z.number().min(0),
    isActive: z.boolean().default(true)
});

export const getHmsServices = async (req: Request, res: Response) => {
    try {
        const services = await prisma.hmsService.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' }
        });
        return res.status(200).json(services);
    } catch (error) {
        console.error('Error fetching HMS services:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const createHmsService = async (req: Request, res: Response) => {
    try {
        const data = createHmsServiceSchema.parse(req.body);
        const service = await prisma.hmsService.create({ data });
        return res.status(201).json(service);
    } catch (error: any) {
        console.error('Error creating HMS service:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateHmsService = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

        const data = createHmsServiceSchema.partial().parse(req.body);
        const service = await prisma.hmsService.update({
            where: { id },
            data
        });
        return res.status(200).json(service);
    } catch (error: any) {
        console.error('Error updating HMS service:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteHmsService = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });
        
        // Logical delete
        await prisma.hmsService.update({
            where: { id },
            data: { isActive: false }
        });
        return res.status(200).json({ success: true });
    } catch (error: any) {
        console.error('Error deleting HMS service:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── HMS Service Doctor Rules CRUD ──────────────────────────────────────────

const serviceRuleSchema = z.object({
    doctorId: z.number().int().positive(),
    revenueType: z.enum(['FIXED', 'PERCENTAGE']),
    amount: z.number().min(0),
});

export const getServiceRules = async (req: Request, res: Response) => {
    try {
        const serviceId = parseInt(req.params.serviceId as string);
        if (isNaN(serviceId)) return res.status(400).json({ error: 'Invalid service ID' });

        const rules = await prisma.hmsServiceDoctorRule.findMany({
            where: { hmsServiceId: serviceId },
            include: { doctor: { select: { id: true, name: true, specialization: true } } },
            orderBy: { doctor: { name: 'asc' } }
        });
        return res.status(200).json(rules);
    } catch (error) {
        console.error('Error fetching service rules:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const createServiceRule = async (req: Request, res: Response) => {
    try {
        const serviceId = parseInt(req.params.serviceId as string);
        if (isNaN(serviceId)) return res.status(400).json({ error: 'Invalid service ID' });

        const data = serviceRuleSchema.parse(req.body);

        const rule = await prisma.hmsServiceDoctorRule.create({
            data: {
                ...data,
                hmsServiceId: serviceId
            },
            include: { doctor: { select: { name: true } } }
        });
        return res.status(201).json(rule);
    } catch (error: any) {
        console.error('Error creating service rule:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        // Handle unique constraint
        if (error.code === 'P2002') return res.status(400).json({ error: 'A rule for this doctor and service already exists' });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateServiceRule = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

        const data = serviceRuleSchema.partial().parse(req.body);
        const rule = await prisma.hmsServiceDoctorRule.update({
            where: { id },
            data,
            include: { doctor: { select: { name: true } } }
        });
        return res.status(200).json(rule);
    } catch (error: any) {
        console.error('Error updating service rule:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteServiceRule = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

        await prisma.hmsServiceDoctorRule.delete({ where: { id } });
        return res.status(200).json({ success: true });
    } catch (error: any) {
        console.error('Error deleting service rule:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// ─── Doctor Revenue Calculation Logic ───────────────────────────────────────

interface DoctorRevenueCalculation {
    serviceId: number;
    doctorId: number;
    servicePrice: number;
    quantity: number;
}

export const calculateDoctorRevenue = async (calculation: DoctorRevenueCalculation): Promise<number> => {
    // 1. Get doctor's revenue rule for this service
    const rule = await prisma.hmsServiceDoctorRule.findUnique({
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
    } else {
        // PERCENTAGE
        return totalServicePrice * (parseFloat(rule.amount.toString()) / 100);
    }
};

// API endpoint for revenue calculation
export const calculateDoctorRevenueApi = async (req: Request, res: Response) => {
    try {
        const { serviceId, doctorId, servicePrice, quantity } = req.body;
        
        const revenue = await calculateDoctorRevenue({
            serviceId: parseInt(serviceId),
            doctorId: parseInt(doctorId),
            servicePrice: parseFloat(servicePrice),
            quantity: parseInt(quantity)
        });

        return res.status(200).json({ revenue });
    } catch (error: any) {
        console.error('Error calculating doctor revenue:', error);
        return res.status(400).json({ error: error.message });
    }
};

// ─── Service Charge Recording ─────────────────────────────────────────────────

const createChargeSchema = z.object({
    hmsServiceId: z.number().int().positive(),
    performerDoctorId: z.number().int().positive(),
    quantity: z.number().int().min(1).default(1),
    notes: z.string().optional()
});

export const createServiceCharge = async (req: Request, res: Response) => {
    try {
        const admissionId = parseInt(req.params.admissionId as string);
        if (isNaN(admissionId)) return res.status(400).json({ error: 'Invalid admission ID' });

        const { hmsServiceId, performerDoctorId, quantity = 1, notes } = createChargeSchema.parse(req.body);

        // Validate admission exists and is active
        const admission = await prisma.hmsAdmission.findFirstOrThrow({
            where: {
                id: admissionId,
                status: 'ACTIVE'
            }
        });

        // Get service details
        const service = await prisma.hmsService.findUniqueOrThrow({
            where: { id: hmsServiceId, isActive: true }
        });

        // Calculate doctor's revenue
        const doctorRevenue = await calculateDoctorRevenue({
            serviceId: hmsServiceId,
            doctorId: performerDoctorId,
            servicePrice: parseFloat(service.basePrice.toString()),
            quantity
        });

        // Create charge record (transactional)
        const charge = await prisma.$transaction(async (tx) => {
            const newCharge = await tx.hmsExtraCharge.create({
                data: {
                    admissionId,
                    description: service.name,
                    amount: service.basePrice,
                    quantity,
                    category: service.category,
                    hmsServiceId,
                    performerDoctorId,
                    doctorRevenueAmount: doctorRevenue,
                    chargedByUserId: req.user!.id
                },
                include: {
                    performerDoctor: {
                        select: { id: true, name: true }
                    }
                }
            });

            // Update admission total
            await tx.hmsAdmission.update({
                where: { id: admissionId },
                data: {
                    totalAmount: {
                        increment: parseFloat(service.basePrice.toString()) * quantity
                    }
                }
            });

            return newCharge;
        });

        return res.status(201).json(charge);
    } catch (error: any) {
        console.error('Error creating service charge:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(400).json({ error: error.message });
    }
};

export const getAdmissionCharges = async (req: Request, res: Response) => {
    try {
        const admissionId = parseInt(req.params.admissionId as string);
        if (isNaN(admissionId)) return res.status(400).json({ error: 'Invalid admission ID' });

        const charges = await prisma.hmsExtraCharge.findMany({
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
    } catch (error: any) {
        console.error('Error fetching admission charges:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const voidServiceCharge = async (req: Request, res: Response) => {
    try {
        const chargeId = parseInt(req.params.chargeId as string);
        if (isNaN(chargeId)) return res.status(400).json({ error: 'Invalid charge ID' });

        const { voidReason } = z.object({ voidReason: z.string().min(1) }).parse(req.body);

        const charge = await prisma.hmsExtraCharge.findUniqueOrThrow({
            where: { id: chargeId }
        });

        if (charge.isVoided) {
            return res.status(400).json({ error: 'Charge is already voided' });
        }

        // Void the charge (transactional)
        const result = await prisma.$transaction(async (tx) => {
            const voidedCharge = await tx.hmsExtraCharge.update({
                where: { id: chargeId },
                data: {
                    isVoided: true,
                    voidedAt: new Date(),
                    voidReason
                }
            });

            // Update admission total
            await tx.hmsAdmission.update({
                where: { id: charge.admissionId },
                data: {
                    totalAmount: {
                        decrement: parseFloat(charge.amount.toString()) * charge.quantity
                    }
                }
            });

            return voidedCharge;
        });

        return res.status(200).json({ success: true, charge: result });
    } catch (error: any) {
        console.error('Error voiding service charge:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(400).json({ error: error.message });
    }
};
