import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

// --- Clinics ---

const clinicSchema = z.object({
    name: z.string().min(1, "Name is required"),
    maxBookingsPerDay: z.number().int().positive("Max bookings must be positive").default(50),
});

export const createClinic = async (req: Request, res: Response) => {
    try {
        const data = clinicSchema.parse(req.body);

        const clinic = await prisma.clinic.create({
            data: {
                name: data.name,
                maxBookingsPerDay: data.maxBookingsPerDay,
            },
        });

        res.status(201).json(clinic);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Create clinic error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateClinic = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const data = clinicSchema.parse(req.body);

        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID' });
        }

        const clinic = await prisma.clinic.update({
            where: { id },
            data: {
                name: data.name,
                maxBookingsPerDay: data.maxBookingsPerDay,
            },
        });

        res.json(clinic);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Update clinic error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// --- Doctors ---

const doctorSchema = z.object({
    name: z.string().min(1, "Name is required"),
    clinicId: z.number().int().positive("Clinic ID must be valid"),
    specialization: z.string().optional(),
});

export const getAllDoctors = async (req: Request, res: Response) => {
    try {
        const { page: pageParam, limit: limitParam, search } = req.query;

        // Pagination defaults
        const page = Math.max(1, parseInt(pageParam as string) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(limitParam as string) || 20));
        const skip = (page - 1) * limit;

        const where: any = {};

        if (search) {
            const trimmedSearch = (search as string).trim();
            where.OR = [
                {
                    name: {
                        contains: trimmedSearch,
                        mode: 'insensitive',
                    },
                },
                {
                    specialization: {
                        contains: trimmedSearch,
                        mode: 'insensitive',
                    },
                },
            ];
        }

        const [doctors, totalCount] = await Promise.all([
            prisma.doctor.findMany({
                where,
                include: {
                    clinic: true,
                },
                orderBy: { name: 'asc' },
                skip,
                take: limit,
            }),
            prisma.doctor.count({ where }),
        ]);

        const totalPages = Math.ceil(totalCount / limit);

        res.json({
            doctors,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages,
            },
        });
    } catch (error) {
        console.error('Get doctors error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const createDoctor = async (req: Request, res: Response) => {
    try {
        const data = doctorSchema.parse(req.body);

        // Check if clinic exists
        const clinic = await prisma.clinic.findUnique({
            where: { id: data.clinicId },
        });

        if (!clinic) {
            return res.status(404).json({ error: 'Clinic not found' });
        }

        const doctor = await prisma.doctor.create({
            data: {
                name: data.name,
                clinicId: data.clinicId,
                specialization: data.specialization,
            },
            include: { clinic: true },
        });

        res.status(201).json(doctor);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Create doctor error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateDoctor = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const data = doctorSchema.parse(req.body);

        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID' });
        }

        const existingDoctor = await prisma.doctor.findUnique({ where: { id } });
        if (!existingDoctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        // Check if clinic exists if changing
        if (data.clinicId !== existingDoctor.clinicId) {
            const clinic = await prisma.clinic.findUnique({
                where: { id: data.clinicId },
            });
            if (!clinic) {
                return res.status(404).json({ error: 'Clinic not found' });
            }
        }

        const doctor = await prisma.doctor.update({
            where: { id },
            data: {
                name: data.name,
                clinicId: data.clinicId,
                specialization: data.specialization,
            },
            include: { clinic: true },
        });

        res.json(doctor);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Update doctor error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// --- Services ---

const serviceSchema = z.object({
    name: z.string().min(1, "Name is required"),
    price: z.number().positive("Price must be positive"),
    type: z.enum(['SERVICE', 'SUPPLY']).optional().default('SERVICE'),
    durationMins: z.number().int().positive("Duration must be positive").default(30),
    clinicIds: z.array(z.number().int().positive()).min(1, "At least one clinic must be selected"),
});

export const getAllServices = async (req: Request, res: Response) => {
    try {
        const { page: pageParam, limit: limitParam, search } = req.query;

        // Check if pagination is completely omitted (e.g., for dropdowns)
        if (!pageParam && !limitParam && !search) {
            const services = await prisma.service.findMany({
                include: {
                    clinics: true,
                },
                orderBy: { name: 'asc' },
            });
            return res.json(services);
        }

        // Pagination defaults
        const page = Math.max(1, parseInt(pageParam as string) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(limitParam as string) || 20));
        const skip = (page - 1) * limit;

        const where: any = {};

        if (search) {
            const trimmedSearch = (search as string).trim();
            where.name = {
                contains: trimmedSearch,
                mode: 'insensitive',
            };
        }

        const [services, totalCount] = await Promise.all([
            prisma.service.findMany({
                where,
                include: {
                    clinics: true,
                },
                orderBy: { name: 'asc' },
                skip,
                take: limit,
            }),
            prisma.service.count({ where }),
        ]);

        const totalPages = Math.ceil(totalCount / limit);

        res.json({
            services,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages,
            },
        });
    } catch (error) {
        console.error('Get services error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const createService = async (req: Request, res: Response) => {
    try {
        const data = serviceSchema.parse(req.body);

        // Verify all clinics exist
        const clinicsInfo = await prisma.clinic.findMany({
            where: { id: { in: data.clinicIds } },
        });

        if (clinicsInfo.length !== data.clinicIds.length) {
            return res.status(400).json({ error: 'One or more clinics invalid' });
        }

        const service = await prisma.service.create({
            data: {
                name: data.name,
                type: data.type,
                price: data.price,
                durationMins: data.durationMins,
                clinics: {
                    connect: data.clinicIds.map(id => ({ id })),
                },
            },
            include: { clinics: true },
        });

        res.status(201).json(service);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Create service error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateService = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const data = serviceSchema.parse(req.body);

        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID' });
        }

        const existingService = await prisma.service.findUnique({
            where: { id },
            include: { clinics: true },
        });

        if (!existingService) {
            return res.status(404).json({ error: 'Service not found' });
        }

        // Verify all clinics exist
        const clinicsInfo = await prisma.clinic.findMany({
            where: { id: { in: data.clinicIds } },
        });

        if (clinicsInfo.length !== data.clinicIds.length) {
            return res.status(400).json({ error: 'One or more clinics invalid' });
        }

        // We need to disconnect clinics that are no longer selected
        const existingClinicIds = existingService.clinics.map(c => c.id);
        const clinicsToDisconnect = existingClinicIds
            .filter(cid => !data.clinicIds.includes(cid))
            .map(cid => ({ id: cid }));

        const clinicsToConnect = data.clinicIds
            .filter(cid => !existingClinicIds.includes(cid))
            .map(cid => ({ id: cid }));

        const service = await prisma.service.update({
            where: { id },
            data: {
                name: data.name,
                type: data.type,
                price: data.price,
                durationMins: data.durationMins,
                clinics: {
                    disconnect: clinicsToDisconnect,
                    connect: clinicsToConnect,
                },
            },
            include: { clinics: true },
        });

        res.json(service);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Update service error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// --- Revenue Settings ---

const revenueSchema = z.object({
    doctorId: z.number().int(),
    serviceId: z.number().int(),
    revenueType: z.enum(['FIXED', 'PERCENTAGE']),
    amount: z.number().nonnegative(),
});

export const getRevenueSettings = async (req: Request, res: Response) => {
    try {
        const { doctorId } = req.query;

        const where = doctorId ? { doctorId: parseInt(doctorId as string) } : {};

        const settings = await prisma.doctorServiceSettings.findMany({
            where,
            include: {
                doctor: { select: { name: true } },
                service: { select: { name: true, price: true } },
            },
        });
        res.json(settings);
    } catch (error) {
        console.error('Get revenue settings error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const assignRevenue = async (req: Request, res: Response) => {
    try {
        const data = revenueSchema.parse(req.body);

        // Validation: Percentage should be 0-100
        if (data.revenueType === 'PERCENTAGE' && data.amount > 100) {
            return res.status(400).json({ error: 'Percentage cannot exceed 100' });
        }

        // Check if doctor and service exist
        const doctor = await prisma.doctor.findUnique({ where: { id: data.doctorId } });
        const service = await prisma.service.findUnique({ where: { id: data.serviceId } });

        if (!doctor || !service) {
            return res.status(404).json({ error: 'Doctor or Service not found' });
        }

        // Upsert the setting
        const setting = await prisma.doctorServiceSettings.upsert({
            where: {
                doctorId_serviceId: {
                    doctorId: data.doctorId,
                    serviceId: data.serviceId,
                },
            },
            update: {
                revenueType: data.revenueType,
                amount: data.amount,
            },
            create: {
                doctorId: data.doctorId,
                serviceId: data.serviceId,
                revenueType: data.revenueType,
                amount: data.amount,
            },
        });

        res.json(setting);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Assign revenue error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// --- Bulk Revenue Assignment (by Clinic & Service) ---

const bulkRevenueSchema = z.object({
    clinicId: z.number().int().positive(),
    serviceId: z.number().int().positive(),
    revenueType: z.enum(['FIXED', 'PERCENTAGE']),
    amount: z.number().nonnegative(),
});

export const assignBulkRevenue = async (req: Request, res: Response) => {
    try {
        const data = bulkRevenueSchema.parse(req.body);

        // Validation: Percentage should be 0-100
        if (data.revenueType === 'PERCENTAGE' && data.amount > 100) {
            return res.status(400).json({ error: 'Percentage cannot exceed 100' });
        }

        // Verify clinic exists
        const clinic = await prisma.clinic.findUnique({ where: { id: data.clinicId } });
        if (!clinic) {
            return res.status(404).json({ error: 'Clinic not found' });
        }

        // Verify service exists
        const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }

        // Get all doctors in this clinic
        const doctors = await prisma.doctor.findMany({
            where: { clinicId: data.clinicId },
            select: { id: true, name: true },
        });

        if (doctors.length === 0) {
            return res.status(400).json({ error: 'No doctors found in this clinic' });
        }

        // Upsert revenue settings for each doctor in a transaction
        const results = await prisma.$transaction(
            doctors.map(doctor =>
                prisma.doctorServiceSettings.upsert({
                    where: {
                        doctorId_serviceId: {
                            doctorId: doctor.id,
                            serviceId: data.serviceId,
                        },
                    },
                    update: {
                        revenueType: data.revenueType,
                        amount: data.amount,
                    },
                    create: {
                        doctorId: doctor.id,
                        serviceId: data.serviceId,
                        revenueType: data.revenueType,
                        amount: data.amount,
                    },
                })
            )
        );

        res.json({
            message: `Revenue settings applied to ${results.length} doctor(s)`,
            count: results.length,
            doctors: doctors.map(d => d.name),
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Bulk assign revenue error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// --- Helpers ---

export const getAllClinics = async (req: Request, res: Response) => {
    try {
        const { page: pageParam, limit: limitParam, search } = req.query;

        // Check if pagination is completely omitted (e.g., for dropdowns)
        if (!pageParam && !limitParam && !search) {
            const clinics = await prisma.clinic.findMany({
                orderBy: { name: 'asc' },
            });
            return res.json(clinics);
        }

        // Pagination defaults
        const page = Math.max(1, parseInt(pageParam as string) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(limitParam as string) || 20));
        const skip = (page - 1) * limit;

        const where: any = {};

        if (search) {
            const trimmedSearch = (search as string).trim();
            where.name = {
                contains: trimmedSearch,
                mode: 'insensitive',
            };
        }

        const [clinics, totalCount] = await Promise.all([
            prisma.clinic.findMany({
                where,
                orderBy: { name: 'asc' },
                skip,
                take: limit,
            }),
            prisma.clinic.count({ where }),
        ]);

        const totalPages = Math.ceil(totalCount / limit);

        res.json({
            clinics,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages,
            },
        });
    } catch (error) {
        console.error('Get clinics error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
