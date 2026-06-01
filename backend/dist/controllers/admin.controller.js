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
exports.getAllClinics = exports.assignBulkRevenue = exports.assignRevenue = exports.getRevenueSettings = exports.updateService = exports.createService = exports.getAllServices = exports.updateDoctor = exports.createDoctor = exports.getAllDoctors = exports.updateClinic = exports.createClinic = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
// --- Clinics ---
const clinicSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Name is required"),
    maxBookingsPerDay: zod_1.z.number().int().positive("Max bookings must be positive").default(50),
});
const createClinic = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = clinicSchema.parse(req.body);
        const clinic = yield prisma_1.prisma.clinic.create({
            data: {
                name: data.name,
                maxBookingsPerDay: data.maxBookingsPerDay,
            },
        });
        res.status(201).json(clinic);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Create clinic error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createClinic = createClinic;
const updateClinic = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        const data = clinicSchema.parse(req.body);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID' });
        }
        const clinic = yield prisma_1.prisma.clinic.update({
            where: { id },
            data: {
                name: data.name,
                maxBookingsPerDay: data.maxBookingsPerDay,
            },
        });
        res.json(clinic);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Update clinic error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateClinic = updateClinic;
// --- Doctors ---
const doctorSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Name is required"),
    clinicId: zod_1.z.number().int().positive("Clinic ID must be valid"),
    specialization: zod_1.z.string().optional(),
});
const getAllDoctors = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { page: pageParam, limit: limitParam, search } = req.query;
        // Pagination defaults
        const page = Math.max(1, parseInt(pageParam) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(limitParam) || 20));
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            const trimmedSearch = search.trim();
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
        const [doctors, totalCount] = yield Promise.all([
            prisma_1.prisma.doctor.findMany({
                where,
                include: {
                    clinic: true,
                },
                orderBy: { name: 'asc' },
                skip,
                take: limit,
            }),
            prisma_1.prisma.doctor.count({ where }),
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
    }
    catch (error) {
        console.error('Get doctors error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAllDoctors = getAllDoctors;
const createDoctor = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = doctorSchema.parse(req.body);
        // Check if clinic exists
        const clinic = yield prisma_1.prisma.clinic.findUnique({
            where: { id: data.clinicId },
        });
        if (!clinic) {
            return res.status(404).json({ error: 'Clinic not found' });
        }
        const doctor = yield prisma_1.prisma.doctor.create({
            data: {
                name: data.name,
                clinicId: data.clinicId,
                specialization: data.specialization,
            },
            include: { clinic: true },
        });
        res.status(201).json(doctor);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Create doctor error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createDoctor = createDoctor;
const updateDoctor = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        const data = doctorSchema.parse(req.body);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID' });
        }
        const existingDoctor = yield prisma_1.prisma.doctor.findUnique({ where: { id } });
        if (!existingDoctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }
        // Check if clinic exists if changing
        if (data.clinicId !== existingDoctor.clinicId) {
            const clinic = yield prisma_1.prisma.clinic.findUnique({
                where: { id: data.clinicId },
            });
            if (!clinic) {
                return res.status(404).json({ error: 'Clinic not found' });
            }
        }
        const doctor = yield prisma_1.prisma.doctor.update({
            where: { id },
            data: {
                name: data.name,
                clinicId: data.clinicId,
                specialization: data.specialization,
            },
            include: { clinic: true },
        });
        res.json(doctor);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Update doctor error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateDoctor = updateDoctor;
// --- Services ---
const serviceSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Name is required"),
    price: zod_1.z.number().positive("Price must be positive"),
    type: zod_1.z.enum(['SERVICE', 'SUPPLY']).optional().default('SERVICE'),
    durationMins: zod_1.z.number().int().positive("Duration must be positive").default(30),
    clinicIds: zod_1.z.array(zod_1.z.number().int().positive()).min(1, "At least one clinic must be selected"),
});
const getAllServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { page: pageParam, limit: limitParam, search } = req.query;
        // Check if pagination is completely omitted (e.g., for dropdowns)
        if (!pageParam && !limitParam && !search) {
            const services = yield prisma_1.prisma.service.findMany({
                include: {
                    clinics: true,
                },
                orderBy: { name: 'asc' },
            });
            return res.json(services);
        }
        // Pagination defaults
        const page = Math.max(1, parseInt(pageParam) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(limitParam) || 20));
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            const trimmedSearch = search.trim();
            where.name = {
                contains: trimmedSearch,
                mode: 'insensitive',
            };
        }
        const [services, totalCount] = yield Promise.all([
            prisma_1.prisma.service.findMany({
                where,
                include: {
                    clinics: true,
                },
                orderBy: { name: 'asc' },
                skip,
                take: limit,
            }),
            prisma_1.prisma.service.count({ where }),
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
    }
    catch (error) {
        console.error('Get services error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAllServices = getAllServices;
const createService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = serviceSchema.parse(req.body);
        // Verify all clinics exist
        const clinicsInfo = yield prisma_1.prisma.clinic.findMany({
            where: { id: { in: data.clinicIds } },
        });
        if (clinicsInfo.length !== data.clinicIds.length) {
            return res.status(400).json({ error: 'One or more clinics invalid' });
        }
        const service = yield prisma_1.prisma.service.create({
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
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Create service error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createService = createService;
const updateService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        const data = serviceSchema.parse(req.body);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID' });
        }
        const existingService = yield prisma_1.prisma.service.findUnique({
            where: { id },
            include: { clinics: true },
        });
        if (!existingService) {
            return res.status(404).json({ error: 'Service not found' });
        }
        // Verify all clinics exist
        const clinicsInfo = yield prisma_1.prisma.clinic.findMany({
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
        const service = yield prisma_1.prisma.service.update({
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
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Update service error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateService = updateService;
// --- Revenue Settings ---
const revenueSchema = zod_1.z.object({
    doctorId: zod_1.z.number().int(),
    serviceId: zod_1.z.number().int(),
    revenueType: zod_1.z.enum(['FIXED', 'PERCENTAGE']),
    amount: zod_1.z.number().nonnegative(),
});
const getRevenueSettings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { doctorId } = req.query;
        const where = doctorId ? { doctorId: parseInt(doctorId) } : {};
        const settings = yield prisma_1.prisma.doctorServiceSettings.findMany({
            where,
            include: {
                doctor: { select: { name: true } },
                service: { select: { name: true, price: true } },
            },
        });
        res.json(settings);
    }
    catch (error) {
        console.error('Get revenue settings error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getRevenueSettings = getRevenueSettings;
const assignRevenue = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = revenueSchema.parse(req.body);
        // Validation: Percentage should be 0-100
        if (data.revenueType === 'PERCENTAGE' && data.amount > 100) {
            return res.status(400).json({ error: 'Percentage cannot exceed 100' });
        }
        // Check if doctor and service exist
        const doctor = yield prisma_1.prisma.doctor.findUnique({ where: { id: data.doctorId } });
        const service = yield prisma_1.prisma.service.findUnique({ where: { id: data.serviceId } });
        if (!doctor || !service) {
            return res.status(404).json({ error: 'Doctor or Service not found' });
        }
        // Upsert the setting
        const setting = yield prisma_1.prisma.doctorServiceSettings.upsert({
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
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Assign revenue error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.assignRevenue = assignRevenue;
// --- Bulk Revenue Assignment (by Clinic & Service) ---
const bulkRevenueSchema = zod_1.z.object({
    clinicId: zod_1.z.number().int().positive(),
    serviceId: zod_1.z.number().int().positive(),
    revenueType: zod_1.z.enum(['FIXED', 'PERCENTAGE']),
    amount: zod_1.z.number().nonnegative(),
});
const assignBulkRevenue = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = bulkRevenueSchema.parse(req.body);
        // Validation: Percentage should be 0-100
        if (data.revenueType === 'PERCENTAGE' && data.amount > 100) {
            return res.status(400).json({ error: 'Percentage cannot exceed 100' });
        }
        // Verify clinic exists
        const clinic = yield prisma_1.prisma.clinic.findUnique({ where: { id: data.clinicId } });
        if (!clinic) {
            return res.status(404).json({ error: 'Clinic not found' });
        }
        // Verify service exists
        const service = yield prisma_1.prisma.service.findUnique({ where: { id: data.serviceId } });
        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }
        // Get all doctors in this clinic
        const doctors = yield prisma_1.prisma.doctor.findMany({
            where: { clinicId: data.clinicId },
            select: { id: true, name: true },
        });
        if (doctors.length === 0) {
            return res.status(400).json({ error: 'No doctors found in this clinic' });
        }
        // Upsert revenue settings for each doctor in a transaction
        const results = yield prisma_1.prisma.$transaction(doctors.map(doctor => prisma_1.prisma.doctorServiceSettings.upsert({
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
        })));
        res.json({
            message: `Revenue settings applied to ${results.length} doctor(s)`,
            count: results.length,
            doctors: doctors.map(d => d.name),
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Bulk assign revenue error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.assignBulkRevenue = assignBulkRevenue;
// --- Helpers ---
const getAllClinics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { page: pageParam, limit: limitParam, search } = req.query;
        // Check if pagination is completely omitted (e.g., for dropdowns)
        if (!pageParam && !limitParam && !search) {
            const clinics = yield prisma_1.prisma.clinic.findMany({
                orderBy: { name: 'asc' },
            });
            return res.json(clinics);
        }
        // Pagination defaults
        const page = Math.max(1, parseInt(pageParam) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(limitParam) || 20));
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            const trimmedSearch = search.trim();
            where.name = {
                contains: trimmedSearch,
                mode: 'insensitive',
            };
        }
        const [clinics, totalCount] = yield Promise.all([
            prisma_1.prisma.clinic.findMany({
                where,
                orderBy: { name: 'asc' },
                skip,
                take: limit,
            }),
            prisma_1.prisma.clinic.count({ where }),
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
    }
    catch (error) {
        console.error('Get clinics error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAllClinics = getAllClinics;
