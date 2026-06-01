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
exports.deleteSurgeryRole = exports.updateSurgeryRole = exports.createSurgeryRole = exports.getSurgeryRoles = exports.createVisitingDoctor = exports.getVisitingDoctors = exports.deleteSurgeryPackage = exports.updateSurgeryPackage = exports.createSurgeryPackage = exports.getSurgeryPackages = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const createSurgeryPackageSchema = zod_1.z.object({
    name: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    price: zod_1.z.number().min(0),
    doctorFee: zod_1.z.number().min(0).default(0),
    surgeryType: zod_1.z.string().default("General")
});
const createVisitingDoctorSchema = zod_1.z.object({
    name: zod_1.z.string(),
    specialization: zod_1.z.string().optional(),
    phone: zod_1.z.string().optional(),
    linkedDoctorId: zod_1.z.number().optional()
});
const createSurgeryRoleSchema = zod_1.z.object({
    name: zod_1.z.string(),
    defaultShare: zod_1.z.number().min(0).max(100).default(0),
    isDefault: zod_1.z.boolean().default(false),
    isActive: zod_1.z.boolean().default(true)
});
// --- Surgery Packages ---
const getSurgeryPackages = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const packages = yield prisma_1.prisma.surgeryPackage.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' }
        });
        return res.status(200).json(packages);
    }
    catch (error) {
        console.error('Error fetching surgery packages:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getSurgeryPackages = getSurgeryPackages;
const createSurgeryPackage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = createSurgeryPackageSchema.parse(req.body);
        const pkg = yield prisma_1.prisma.surgeryPackage.create({ data });
        return res.status(201).json(pkg);
    }
    catch (error) {
        console.error('Error creating surgery package:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createSurgeryPackage = createSurgeryPackage;
const updateSurgeryPackage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        // allow partial updates via zod by making all fields optional
        const updateSchema = createSurgeryPackageSchema.partial().extend({
            isActive: zod_1.z.boolean().optional()
        });
        const data = updateSchema.parse(req.body);
        const pkg = yield prisma_1.prisma.surgeryPackage.update({
            where: { id },
            data
        });
        return res.status(200).json(pkg);
    }
    catch (error) {
        console.error('Error updating surgery package:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateSurgeryPackage = updateSurgeryPackage;
const deleteSurgeryPackage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        yield prisma_1.prisma.surgeryPackage.update({ where: { id }, data: { isActive: false } });
        return res.status(200).json({ success: true });
    }
    catch (error) {
        console.error('Error deleting surgery package:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.deleteSurgeryPackage = deleteSurgeryPackage;
// --- Visiting Doctors ---
const getVisitingDoctors = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doctors = yield prisma_1.prisma.visitingDoctor.findMany({
            include: {
                linkedDoctor: {
                    select: { id: true, name: true }
                }
            },
            orderBy: { name: 'asc' }
        });
        return res.status(200).json(doctors);
    }
    catch (error) {
        console.error('Error fetching visiting doctors:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getVisitingDoctors = getVisitingDoctors;
const createVisitingDoctor = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = createVisitingDoctorSchema.parse(req.body);
        const doctor = yield prisma_1.prisma.visitingDoctor.create({ data });
        return res.status(201).json(doctor);
    }
    catch (error) {
        console.error('Error creating visiting doctor:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createVisitingDoctor = createVisitingDoctor;
// --- Surgery Roles ---
const getSurgeryRoles = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const roles = yield prisma_1.prisma.hmsSurgeryRole.findMany({
            orderBy: { name: 'asc' }
        });
        return res.status(200).json(roles);
    }
    catch (error) {
        console.error('Error fetching surgery roles:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getSurgeryRoles = getSurgeryRoles;
const createSurgeryRole = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = createSurgeryRoleSchema.parse(req.body);
        const role = yield prisma_1.prisma.hmsSurgeryRole.create({ data });
        return res.status(201).json(role);
    }
    catch (error) {
        console.error('Error creating surgery role:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createSurgeryRole = createSurgeryRole;
const updateSurgeryRole = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        const data = createSurgeryRoleSchema.partial().parse(req.body);
        const role = yield prisma_1.prisma.hmsSurgeryRole.update({
            where: { id },
            data
        });
        return res.status(200).json(role);
    }
    catch (error) {
        console.error('Error updating surgery role:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateSurgeryRole = updateSurgeryRole;
const deleteSurgeryRole = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        yield prisma_1.prisma.hmsSurgeryRole.delete({ where: { id } });
        return res.status(200).json({ success: true });
    }
    catch (error) {
        console.error('Error deleting surgery role:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.deleteSurgeryRole = deleteSurgeryRole;
