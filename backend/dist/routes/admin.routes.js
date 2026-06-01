"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const admin_controller_1 = require("../controllers/admin.controller");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_1.authenticate);
// Read-only role list — can view doctors, clinics, services for reports
const READ_ROLES = ['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER'];
const ADMIN_ONLY = ['ADMINISTRATOR'];
// Doctors — GET is open to all authenticated users (Receptionist needs it for HMS admissions)
router.get('/doctors', admin_controller_1.getAllDoctors);
router.post('/doctors', (0, rbac_1.checkPermission)(ADMIN_ONLY), admin_controller_1.createDoctor);
router.put('/doctors/:id', (0, rbac_1.checkPermission)(ADMIN_ONLY), admin_controller_1.updateDoctor);
// Services
router.get('/services', (0, rbac_1.checkPermission)(READ_ROLES), admin_controller_1.getAllServices);
router.post('/services', (0, rbac_1.checkPermission)(ADMIN_ONLY), admin_controller_1.createService);
router.put('/services/:id', (0, rbac_1.checkPermission)(ADMIN_ONLY), admin_controller_1.updateService);
// Revenue
router.get('/revenue', (0, rbac_1.checkPermission)(READ_ROLES), admin_controller_1.getRevenueSettings);
router.post('/revenue/bulk', (0, rbac_1.checkPermission)(ADMIN_ONLY), admin_controller_1.assignBulkRevenue);
router.post('/revenue', (0, rbac_1.checkPermission)(ADMIN_ONLY), admin_controller_1.assignRevenue);
// Clinics
router.get('/clinics', (0, rbac_1.checkPermission)(READ_ROLES), admin_controller_1.getAllClinics);
router.post('/clinics', (0, rbac_1.checkPermission)(ADMIN_ONLY), admin_controller_1.createClinic);
router.put('/clinics/:id', (0, rbac_1.checkPermission)(ADMIN_ONLY), admin_controller_1.updateClinic);
exports.default = router;
