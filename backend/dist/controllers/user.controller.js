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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSystemComponents = exports.updateUserPermissions = exports.getUserPermissions = exports.deleteUser = exports.updateUser = exports.createUser = exports.getUsers = void 0;
const prisma_1 = require("../lib/prisma");
const bcrypt_1 = __importDefault(require("bcrypt"));
const zod_1 = require("zod");
const userSchema = zod_1.z.object({
    username: zod_1.z.string().min(3),
    password: zod_1.z.string().min(6).optional(), // optional on update
    role: zod_1.z.enum(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']),
});
const getUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const users = yield prisma_1.prisma.user.findMany({
            select: {
                id: true,
                username: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            }
        });
        return res.status(200).json(users);
    }
    catch (error) {
        console.error('Error fetching users:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getUsers = getUsers;
const createUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { username, password, role } = userSchema.parse(req.body);
        if (!password) {
            return res.status(400).json({ error: 'Password is required' });
        }
        const existing = yield prisma_1.prisma.user.findUnique({ where: { username } });
        if (existing) {
            return res.status(400).json({ error: 'Username already exists' });
        }
        const passwordHash = yield bcrypt_1.default.hash(password, 10);
        const user = yield prisma_1.prisma.user.create({
            data: { username, passwordHash, role },
            select: { id: true, username: true, role: true }
        });
        return res.status(201).json(user);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues[0].message });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createUser = createUser;
const updateUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        const { username, password, role } = userSchema.parse(req.body);
        const user = yield prisma_1.prisma.user.findUnique({ where: { id } });
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        const data = { username, role };
        if (password) {
            data.passwordHash = yield bcrypt_1.default.hash(password, 10);
        }
        const updated = yield prisma_1.prisma.user.update({
            where: { id },
            data,
            select: { id: true, username: true, role: true }
        });
        return res.status(200).json(updated);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues[0].message });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateUser = updateUser;
const deleteUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        yield prisma_1.prisma.user.delete({ where: { id } });
        return res.status(204).send();
    }
    catch (error) {
        console.error('Delete user error:', error);
        return res.status(500).json({ error: 'Internal server error (perhaps relations prevent deletion)' });
    }
});
exports.deleteUser = deleteUser;
const updatePermissionsSchema = zod_1.z.object({
    permissions: zod_1.z.array(zod_1.z.object({
        component: zod_1.z.string(),
        canView: zod_1.z.boolean(),
        canAdd: zod_1.z.boolean(),
        canEdit: zod_1.z.boolean(),
        canDelete: zod_1.z.boolean()
    }))
});
const getUserPermissions = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const permissions = yield prisma_1.prisma.userPermission.findMany({
            where: { userId: Number(id) }
        });
        return res.json(permissions);
    }
    catch (error) {
        console.error('Error fetching user permissions:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getUserPermissions = getUserPermissions;
const updateUserPermissions = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { permissions } = updatePermissionsSchema.parse(req.body);
        // Update permissions in a transaction
        yield prisma_1.prisma.$transaction(permissions.map(p => prisma_1.prisma.userPermission.upsert({
            where: {
                userId_component: {
                    userId: Number(id),
                    component: p.component
                }
            },
            update: {
                canView: p.canView,
                canAdd: p.canAdd,
                canEdit: p.canEdit,
                canDelete: p.canDelete
            },
            create: {
                userId: Number(id),
                component: p.component,
                canView: p.canView,
                canAdd: p.canAdd,
                canEdit: p.canEdit,
                canDelete: p.canDelete
            }
        })));
        return res.json({ message: 'Permissions updated successfully' });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Error updating permissions:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateUserPermissions = updateUserPermissions;
const getSystemComponents = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const components = [
        'DASHBOARD',
        'BOOK_APPOINTMENT',
        'INSTALLMENTS',
        'APPOINTMENTS',
        'RESERVATIONS',
        'HMS_ADMISSION',
        'HMS_BED_MAP',
        'HMS_ADMISSIONS_HISTORY',
        'HMS_SURGERY_PACKAGES',
        'HMS_INVENTORY',
        'HMS_ROOMS',
        'DOCTORS',
        'CLINICS',
        'EXTERNAL_PARTIES',
        'SERVICES',
        'REVENUE',
        'HMS_SERVICES',
        'HMS_SURGERY_ROLES',
        'SURGERY_FINANCIALS',
        'HMS_QUICK_PAYMENT',
        'HMS_SHIFTS',
        'HMS_REPORTS',
        'HMS_DOCTOR_REVENUE_REPORT',
        'HMS_SURGEON_REPORT',
        'REPORTS',
        'USERS',
        'AUDIT_LOGS',
        'SETTINGS',
        'MANUAL'
    ];
    return res.json(components);
});
exports.getSystemComponents = getSystemComponents;
