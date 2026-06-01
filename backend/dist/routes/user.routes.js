"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const router = (0, express_1.Router)();
// Full access: Admin, Manager
const MANAGE_ROLES = ['ADMINISTRATOR', 'MANAGER'];
// Read access: Admin, Manager, Reviewer
const READ_ROLES = ['ADMINISTRATOR', 'MANAGER', 'REVIEWER'];
router.use(auth_1.authenticate);
router.get('/', (0, rbac_1.checkPermission)(READ_ROLES), user_controller_1.getUsers);
router.post('/', (0, rbac_1.checkPermission)(MANAGE_ROLES), user_controller_1.createUser);
router.put('/:id', (0, rbac_1.checkPermission)(MANAGE_ROLES), user_controller_1.updateUser);
router.delete('/:id', (0, rbac_1.checkPermission)(MANAGE_ROLES), user_controller_1.deleteUser);
// Permission Management
router.get('/components', (0, rbac_1.checkPermission)(MANAGE_ROLES), user_controller_1.getSystemComponents);
router.get('/:id/permissions', (0, rbac_1.checkPermission)(MANAGE_ROLES), user_controller_1.getUserPermissions);
router.put('/:id/permissions', (0, rbac_1.checkPermission)(MANAGE_ROLES), user_controller_1.updateUserPermissions);
exports.default = router;
