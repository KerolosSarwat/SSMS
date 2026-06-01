import { prisma } from '../lib/prisma';

export const logAction = async (
    userId: number,
    action: string,
    entity: string,
    entityId: number,
    details?: string,
    ipAddress?: string,
    oldValue?: any,
    newValue?: any
) => {
    try {
        await prisma.auditLog.create({
            data: {
                userId,
                action,
                entity,
                entityId,
                details,
                ipAddress,
                oldValue: oldValue ? JSON.parse(JSON.stringify(oldValue)) : undefined,
                newValue: newValue ? JSON.parse(JSON.stringify(newValue)) : undefined
            }
        });
    } catch (error) {
        console.error("Failed to write audit log:", error);
    }
};
