import { Request, Response, NextFunction } from 'express';

// Extend Express Request to include user
declare global {
    namespace Express {
        interface Request {
            user?: { id: number; role: string; username: string };
        }
    }
}

export const checkPermission = (allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = req.user;

        if (!user) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        if (!allowedRoles.includes(user.role)) {
            console.log(`RBAC Deny: User role '${user.role}' not in allowed roles: ${JSON.stringify(allowedRoles)}`);
            return res.status(403).json({ error: "Forbidden: Insufficient Permissions" });
        }

        next();
    };
};
