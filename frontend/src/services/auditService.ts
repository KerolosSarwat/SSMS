import api from '../lib/api';

export interface AuditLog {
    id: number;
    userId: number;
    action: string;
    entity: string;
    entityId: number;
    details: string | null;
    ipAddress: string | null;
    createdAt: string;
    user: {
        username: string;
        role: string;
    };
}

const auditService = {
    getAuditLogs: async (): Promise<AuditLog[]> => {
        const response = await api.get('/audit-logs');
        return response.data;
    }
};

export default auditService;
