"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkPermission = void 0;
const checkPermission = (allowedRoles) => {
    return (req, res, next) => {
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
exports.checkPermission = checkPermission;
