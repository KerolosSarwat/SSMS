import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcrypt';
import { z } from 'zod';

const userSchema = z.object({
    username: z.string().min(3),
    password: z.string().min(6).optional(), // optional on update
    role: z.enum(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']),
});

export const getUsers = async (req: Request, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                username: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            }
        });
        return res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const createUser = async (req: Request, res: Response) => {
    try {
        const { username, password, role } = userSchema.parse(req.body);

        if (!password) {
            return res.status(400).json({ error: 'Password is required' });
        }

        const existing = await prisma.user.findUnique({ where: { username } });
        if (existing) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        const passwordHash = await bcrypt.hash(password as string, 10);
        const user = await prisma.user.create({
            data: { username, passwordHash, role },
            select: { id: true, username: true, role: true }
        });

        return res.status(201).json(user);
    } catch (error: any) {
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues[0].message });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateUser = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const { username, password, role } = userSchema.parse(req.body);

        const user = await prisma.user.findUnique({ where: { id } });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const data: any = { username, role };
        if (password) {
            data.passwordHash = await bcrypt.hash(password as string, 10);
        }

        const updated = await prisma.user.update({
            where: { id },
            data,
            select: { id: true, username: true, role: true }
        });

        return res.status(200).json(updated);
    } catch (error: any) {
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues[0].message });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteUser = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        await prisma.user.delete({ where: { id } });
        return res.status(204).send();
    } catch (error) {
        console.error('Delete user error:', error);
        return res.status(500).json({ error: 'Internal server error (perhaps relations prevent deletion)' });
    }
};
const updatePermissionsSchema = z.object({
    permissions: z.array(z.object({
        component: z.string(),
        canView: z.boolean(),
        canAdd: z.boolean(),
        canEdit: z.boolean(),
        canDelete: z.boolean()
    }))
});

export const getUserPermissions = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const permissions = await prisma.userPermission.findMany({
            where: { userId: Number(id) }
        });
        return res.json(permissions);
    } catch (error) {
        console.error('Error fetching user permissions:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateUserPermissions = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { permissions } = updatePermissionsSchema.parse(req.body);

        // Update permissions in a transaction
        await prisma.$transaction(
            permissions.map(p => prisma.userPermission.upsert({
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
            }))
        );

        return res.json({ message: 'Permissions updated successfully' });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Error updating permissions:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const getSystemComponents = async (req: Request, res: Response) => {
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
};
