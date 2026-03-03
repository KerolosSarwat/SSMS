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
