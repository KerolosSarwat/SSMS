import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const createSurgeryPackageSchema = z.object({
    name: z.string(),
    description: z.string().optional(),
    price: z.number().min(0),
    doctorFee: z.number().min(0).default(0),
    surgeryType: z.string().default("General")
});

const createVisitingDoctorSchema = z.object({
    name: z.string(),
    specialization: z.string().optional(),
    phone: z.string().optional(),
    linkedDoctorId: z.number().optional()
});

const createSurgeryRoleSchema = z.object({
    name: z.string(),
    defaultShare: z.number().min(0).max(100).default(0),
    isDefault: z.boolean().default(false),
    isActive: z.boolean().default(true)
});

// --- Surgery Packages ---
export const getSurgeryPackages = async (req: Request, res: Response) => {
    try {
        const packages = await prisma.surgeryPackage.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' }
        });
        return res.status(200).json(packages);
    } catch (error) {
        console.error('Error fetching surgery packages:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const createSurgeryPackage = async (req: Request, res: Response) => {
    try {
        const data = createSurgeryPackageSchema.parse(req.body);
        const pkg = await prisma.surgeryPackage.create({ data });
        return res.status(201).json(pkg);
    } catch (error: any) {
        console.error('Error creating surgery package:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateSurgeryPackage = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

        // allow partial updates via zod by making all fields optional
        const updateSchema = createSurgeryPackageSchema.partial().extend({
            isActive: z.boolean().optional()
        });

        const data = updateSchema.parse(req.body);
        const pkg = await prisma.surgeryPackage.update({
            where: { id },
            data
        });
        return res.status(200).json(pkg);
    } catch (error: any) {
        console.error('Error updating surgery package:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteSurgeryPackage = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });
        await prisma.surgeryPackage.update({ where: { id }, data: { isActive: false } });
        return res.status(200).json({ success: true });
    } catch (error: any) {
        console.error('Error deleting surgery package:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// --- Visiting Doctors ---
export const getVisitingDoctors = async (req: Request, res: Response) => {
    try {
        const doctors = await prisma.visitingDoctor.findMany({
            include: {
                linkedDoctor: {
                    select: { id: true, name: true }
                }
            },
            orderBy: { name: 'asc' }
        });
        return res.status(200).json(doctors);
    } catch (error) {
        console.error('Error fetching visiting doctors:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const createVisitingDoctor = async (req: Request, res: Response) => {
    try {
        const data = createVisitingDoctorSchema.parse(req.body);
        const doctor = await prisma.visitingDoctor.create({ data });
        return res.status(201).json(doctor);
    } catch (error: any) {
        console.error('Error creating visiting doctor:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// --- Surgery Roles ---
export const getSurgeryRoles = async (req: Request, res: Response) => {
    try {
        const roles = await prisma.hmsSurgeryRole.findMany({
            orderBy: { name: 'asc' }
        });
        return res.status(200).json(roles);
    } catch (error) {
        console.error('Error fetching surgery roles:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const createSurgeryRole = async (req: Request, res: Response) => {
    try {
        const data = createSurgeryRoleSchema.parse(req.body);
        const role = await prisma.hmsSurgeryRole.create({ data });
        return res.status(201).json(role);
    } catch (error: any) {
        console.error('Error creating surgery role:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateSurgeryRole = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

        const data = createSurgeryRoleSchema.partial().parse(req.body);
        const role = await prisma.hmsSurgeryRole.update({
            where: { id },
            data
        });
        return res.status(200).json(role);
    } catch (error: any) {
        console.error('Error updating surgery role:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteSurgeryRole = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });
        await prisma.hmsSurgeryRole.delete({ where: { id } });
        return res.status(200).json({ success: true });
    } catch (error: any) {
        console.error('Error deleting surgery role:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
