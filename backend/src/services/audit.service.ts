import { prisma } from '../lib/prisma';

export const logAction = async (
    userId: number,
    action: string,
    entity: string,
    entityId: number,
    details?: string,
    ipAddress?: string
) => {
    try {
        await prisma.auditLog.create({
            data: {
                userId,
                action,
                entity,
                entityId,
                details,
                ipAddress
            }
        });
    } catch (error) {
        console.error("Failed to write audit log:", error);
        // Don't throw, as auditing failure shouldn't block the main action ideally,
        // though in high-compliance systems it might need to.
    }
};
