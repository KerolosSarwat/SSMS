import { Router } from 'express';
import { getUsers, createUser, updateUser, deleteUser, getUserPermissions, updateUserPermissions, getSystemComponents } from '../controllers/user.controller';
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

// Permission Management
router.get('/components', checkPermission(MANAGE_ROLES), getSystemComponents);
router.get('/:id/permissions', checkPermission(MANAGE_ROLES), getUserPermissions);
router.put('/:id/permissions', checkPermission(MANAGE_ROLES), updateUserPermissions);

export default router;
