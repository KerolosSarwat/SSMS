"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const audit_controller_1 = require("../controllers/audit.controller");
const rbac_1 = require("../middleware/rbac");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Reviewer/Admin can view logs
router.get('/', auth_1.authenticate, (0, rbac_1.checkPermission)(['REVIEWER', 'ADMINISTRATOR']), audit_controller_1.getAuditLogs);
exports.default = router;
