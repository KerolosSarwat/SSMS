import { Request, Response, NextFunction } from 'express';
import { logAction } from '../services/audit.service';

export const auditRequest = (req: Request, res: Response, next: NextFunction) => {
    // Only audit data-modification methods
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
        res.on('finish', () => {
            // Only log if request was authenticated (has user) and successful/client-error
            // (Logging failures is also good, but we need a user ID)
            if (req.user && res.statusCode < 500) {
                const entity = (req.baseUrl || req.originalUrl || '').split('/').pop() || 'unknown'; // e.g. 'appointments'
                const action = `${req.method} ${entity}`;

                // Try to infer entity ID from response body (if JSON) 
                // or request params? This is tricky in a generic middleware.
                // For now, we'll log generic action.

                // Ideally, controllers should call logAction directly for precise details,
                // but this middleware catches everything as a safety net.
                logAction(
                    req.user.id,
                    action,
                    entity,
                    0, // Generic ID
                    `Status: ${res.statusCode} ${req.originalUrl}`,
                    req.ip
                );
            }
        });
    }
    next();
};
