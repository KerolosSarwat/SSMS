import { Router } from 'express';
import { getExternalParties, createExternalParty, updateExternalParty, deleteExternalParty } from '../controllers/externalParties.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';


const router = Router();

router.get('/', authenticate, checkPermission(['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER', 'RECEPTIONIST']), getExternalParties);
router.post('/', authenticate, checkPermission(['ADMINISTRATOR']), createExternalParty);
router.put('/:id', authenticate, checkPermission(['ADMINISTRATOR']), updateExternalParty);
router.delete('/:id', authenticate, checkPermission(['ADMINISTRATOR']), deleteExternalParty);

export default router;
