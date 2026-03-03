import { Router } from 'express';
import { getUsers, createUser, updateUser, deleteUser } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();

// Full access: Admin, Manager
const MANAGE_ROLES = ['ADMINISTRATOR', 'MANAGER'];
// Read access: Admin, Manager, Reviewer
const READ_ROLES = ['ADMINISTRATOR', 'MANAGER', 'REVIEWER'];

router.use(authenticate);

router.get('/', checkPermission(READ_ROLES), getUsers);
router.post('/', checkPermission(MANAGE_ROLES), createUser);
router.put('/:id', checkPermission(MANAGE_ROLES), updateUser);
router.delete('/:id', checkPermission(MANAGE_ROLES), deleteUser);

export default router;
