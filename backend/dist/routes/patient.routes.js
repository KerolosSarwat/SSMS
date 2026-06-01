"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const patient_controller_1 = require("../controllers/patient.controller");
const rbac_1 = require("../middleware/rbac");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Retrieve all patients or search (Receptionist/Admin/Doctor/Accountant/Reviewer/Manager)
router.get('/', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ADMINISTRATOR', 'DOCTOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER']), patient_controller_1.getPatients);
router.get('/search', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ADMINISTRATOR', 'DOCTOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER']), patient_controller_1.searchPatients);
// Create new patient (Receptionist/Admin)
router.post('/', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ADMINISTRATOR']), patient_controller_1.createPatient);
exports.default = router;
