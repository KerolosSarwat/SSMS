"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const schedule_controller_1 = require("../controllers/schedule.controller");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const router = (0, express_1.Router)();
// All routes require authentication and ADMINISTRATOR role
router.get('/doctor/:doctorId', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR']), schedule_controller_1.getDoctorSchedules);
router.post('/', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR']), schedule_controller_1.createSchedule);
router.put('/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR']), schedule_controller_1.updateSchedule);
router.delete('/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR']), schedule_controller_1.deleteSchedule);
exports.default = router;
