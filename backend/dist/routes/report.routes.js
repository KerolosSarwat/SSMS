"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const report_controller_1 = require("../controllers/report.controller");
const rbac_1 = require("../middleware/rbac");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// All routes require authentication and ACCOUNTANT, MANAGER, or ADMINISTRATOR role
router.get('/reservations', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR', 'REVIEWER']), report_controller_1.getAllReservations);
router.put('/reservations/:id/cancel', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']), report_controller_1.cancelAppointment);
router.get('/receptionists', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR', 'REVIEWER']), report_controller_1.getAllReceptionists);
router.get('/receptionists/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR', 'REVIEWER']), report_controller_1.getReceptionistReport);
// Summary report — all clinics aggregated metrics (excludes RECEPTIONIST)
router.get('/summary', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']), report_controller_1.getSummaryReport);
// Detailed report — patient-level data for a specific clinic (excludes RECEPTIONIST)
router.get('/detailed', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']), report_controller_1.getDetailedReport);
// Doctor Revenue Report
router.get('/doctor-revenue', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']), report_controller_1.getDoctorRevenueReport);
// Doctor Salary Detailed Report
router.get('/doctor-salary', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']), report_controller_1.getDoctorSalaryReport);
// External Party Settlement Report
router.get('/external-party', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']), report_controller_1.getExternalPartyReport);
exports.default = router;
