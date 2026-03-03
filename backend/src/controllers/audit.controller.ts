import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const getAuditLogs = async (req: Request, res: Response) => {
    try {
        const logs = await prisma.auditLog.findMany({
            include: { user: { select: { username: true, role: true } } },
            orderBy: { createdAt: 'desc' },
            take: 100 // Limit results
        });
        return res.json(logs);
    } catch (error) {
        return res.status(500).json({ error: "Failed to fetch audit logs" });
    }
};
