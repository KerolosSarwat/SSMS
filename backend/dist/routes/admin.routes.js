"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const admin_controller_1 = require("../controllers/admin.controller");
const router = (0, express_1.Router)();
// Protect all admin routes
router.use(auth_1.authenticate);
router.use((0, rbac_1.checkPermission)(['ADMINISTRATOR']));
// Doctors
router.get('/doctors', admin_controller_1.getAllDoctors);
router.post('/doctors', admin_controller_1.createDoctor);
router.put('/doctors/:id', admin_controller_1.updateDoctor);
// Services
router.get('/services', admin_controller_1.getAllServices);
router.post('/services', admin_controller_1.createService);
router.put('/services/:id', admin_controller_1.updateService);
// Revenue
router.get('/revenue', admin_controller_1.getRevenueSettings);
router.post('/revenue', admin_controller_1.assignRevenue);
// Helpers
router.get('/clinics', admin_controller_1.getAllClinics);
router.post('/clinics', admin_controller_1.createClinic);
router.put('/clinics/:id', admin_controller_1.updateClinic);
exports.default = router;
