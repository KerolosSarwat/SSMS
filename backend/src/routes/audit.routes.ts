import { Router } from 'express';
import { getAuditLogs } from '../controllers/audit.controller';
import { checkPermission } from '../middleware/rbac';
import { authenticate } from '../middleware/auth';

const router = Router();

// Reviewer/Admin can view logs
router.get('/', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']), getAuditLogs);

export default router;
