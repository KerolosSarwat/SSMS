"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const appointment_controller_1 = require("../controllers/appointment.controller");
const rbac_1 = require("../middleware/rbac");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Public or Authenticated ? Usually Authenticated
router.get('/availability', appointment_controller_1.getDoctorAvailability);
// Protected: Receptionist or Admin only
router.post('/', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ADMINISTRATOR']), appointment_controller_1.createAppointment);
exports.default = router;
