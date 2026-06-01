"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const hmsAdmission_controller_1 = require("../controllers/hmsAdmission.controller");
const hmsBed_controller_1 = require("../controllers/hmsBed.controller");
const hmsSurgery_controller_1 = require("../controllers/hmsSurgery.controller");
const hmsService_controller_1 = require("../controllers/hmsService.controller");
const hmsCharge_controller_1 = require("../controllers/hmsCharge.controller");
const hmsPayment_controller_1 = require("../controllers/hmsPayment.controller");
const hmsReport_controller_1 = require("../controllers/hmsReport.controller");
const admissionSettlement_controller_1 = require("../controllers/admissionSettlement.controller");
const reports_controller_1 = require("../controllers/reports.controller");
const inventory_controller_1 = require("../controllers/inventory.controller");
const hmsShift_controller_1 = require("../controllers/hmsShift.controller");
const analytics_controller_1 = require("../controllers/analytics.controller");
const router = (0, express_1.Router)();
// --- BEDS & ROOMS ---
router.get('/beds', auth_1.authenticate, hmsBed_controller_1.getBeds);
router.get('/rooms', auth_1.authenticate, hmsBed_controller_1.getRooms);
router.post('/rooms', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR', 'MANAGER']), hmsBed_controller_1.createRoom);
router.put('/rooms/:ward/:roomNumber', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR', 'MANAGER']), hmsBed_controller_1.updateRoom);
router.delete('/rooms/:ward/:roomNumber', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR', 'MANAGER']), hmsBed_controller_1.deleteRoom);
router.post('/beds', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR', 'MANAGER']), hmsBed_controller_1.createBed);
router.patch('/beds/:id/status', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ADMINISTRATOR', 'MANAGER']), hmsBed_controller_1.updateBedStatus);
// --- SURGERY PACKAGES & VISITING DOCTORS ---
router.get('/surgery-packages', auth_1.authenticate, hmsSurgery_controller_1.getSurgeryPackages);
router.post('/surgery-packages', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), hmsSurgery_controller_1.createSurgeryPackage);
router.put('/surgery-packages/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), hmsSurgery_controller_1.updateSurgeryPackage);
router.delete('/surgery-packages/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), hmsSurgery_controller_1.deleteSurgeryPackage);
router.get('/visiting-doctors', auth_1.authenticate, hmsSurgery_controller_1.getVisitingDoctors);
router.post('/visiting-doctors', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ADMINISTRATOR', 'MANAGER']), hmsSurgery_controller_1.createVisitingDoctor);
router.get('/surgery-roles', auth_1.authenticate, hmsSurgery_controller_1.getSurgeryRoles);
router.post('/surgery-roles', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR', 'MANAGER']), hmsSurgery_controller_1.createSurgeryRole);
router.put('/surgery-roles/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR', 'MANAGER']), hmsSurgery_controller_1.updateSurgeryRole);
router.delete('/surgery-roles/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR', 'MANAGER']), hmsSurgery_controller_1.deleteSurgeryRole);
// --- HMS SERVICES (Labs, Rays, etc.) ---
router.get('/services', auth_1.authenticate, hmsService_controller_1.getHmsServices);
router.post('/services', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), hmsService_controller_1.createHmsService);
router.put('/services/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), hmsService_controller_1.updateHmsService);
router.delete('/services/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), hmsService_controller_1.deleteHmsService);
// --- HMS SERVICE DOCTOR RULES ---
router.get('/services/:serviceId/rules', auth_1.authenticate, hmsService_controller_1.getServiceRules);
router.post('/services/:serviceId/rules', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), hmsService_controller_1.createServiceRule);
router.put('/services/rules/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), hmsService_controller_1.updateServiceRule);
router.delete('/services/rules/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), hmsService_controller_1.deleteServiceRule);
// --- DOCTOR REVENUE CALCULATION ---
router.post('/services/calculate-revenue', auth_1.authenticate, hmsService_controller_1.calculateDoctorRevenueApi);
// --- ADMISSIONS ---
router.post('/admissions', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ADMINISTRATOR']), hmsAdmission_controller_1.createAdmission);
router.get('/admissions/active', auth_1.authenticate, hmsAdmission_controller_1.getActiveAdmissions);
router.get('/admissions/:id', auth_1.authenticate, hmsAdmission_controller_1.getAdmissionDetails);
router.patch('/admissions/:id/discharge', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ADMINISTRATOR']), hmsAdmission_controller_1.dischargeAdmission);
router.patch('/admissions/:id/team-split', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR', 'ACCOUNTANT']), hmsAdmission_controller_1.updateSurgeryTeam);
router.get('/admissions', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR', 'REVIEWER']), hmsAdmission_controller_1.getAdmissions);
// --- PAYMENTS & EXTRA CHARGES ---
router.post('/admissions/:id/payments', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), hmsPayment_controller_1.addPayment);
router.post('/admissions/:id/extra-charges', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), hmsPayment_controller_1.addExtraCharge);
router.put('/extra-charges/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), hmsPayment_controller_1.updateExtraCharge);
router.delete('/extra-charges/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), hmsPayment_controller_1.deleteExtraCharge);
// --- NEW TRANSACTIONAL CHARGES ---
router.post('/admissions/:id/charges', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), hmsCharge_controller_1.addCharge);
router.get('/admissions/:id/charges', auth_1.authenticate, hmsCharge_controller_1.getCharges);
router.post('/admissions/:id/charges/:chargeId/void', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR']), hmsCharge_controller_1.voidCharge);
// --- SERVICE CHARGE RECORDING ---
router.post('/admissions/:admissionId/charges', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), hmsService_controller_1.createServiceCharge);
router.get('/admissions/:admissionId/charges', auth_1.authenticate, hmsService_controller_1.getAdmissionCharges);
router.post('/charges/:chargeId/void', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR']), hmsService_controller_1.voidServiceCharge);
// --- REPORTS ---
router.get('/reports/test', (req, res) => res.json({ message: 'Reports route working' }));
router.get('/reports/simple', (req, res) => res.json({ message: 'Simple test route' }));
router.get('/reports/cash-flow', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), hmsReport_controller_1.getCashFlowReport);
router.get('/reports/in-house-debt', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), hmsReport_controller_1.getInHouseDebtReport);
router.get('/reports/package-profitability', auth_1.authenticate, (0, rbac_1.checkPermission)(['MANAGER', 'ADMINISTRATOR']), hmsReport_controller_1.getPackageProfitabilityReport);
router.get('/reports/surgeon-settlement', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), hmsReport_controller_1.getSurgeonSettlementReport);
router.post('/reports/surgeon-settlement/toggle', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), hmsReport_controller_1.toggleSurgeonCommissionStatus);
router.get('/reports/insurance-revenue', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), hmsReport_controller_1.getInsuranceRevenueReport);
router.get('/reports/daily-cashier-summary', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), hmsReport_controller_1.getDailyCashierSummary);
router.get('/reports/occupancy-statistics', auth_1.authenticate, (0, rbac_1.checkPermission)(['MANAGER', 'ADMINISTRATOR']), hmsReport_controller_1.getOccupancyStatistics);
router.get('/reports/doctor-revenue', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), reports_controller_1.getDoctorRevenueReport);
// --- NEW DOCTOR REVENUE REPORTS ---
router.get('/reports/doctor-revenue-detailed', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), reports_controller_1.getDoctorRevenueDetails);
router.get('/reports/doctor-revenue-details', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), reports_controller_1.getDoctorRevenueDetails);
router.get('/reports/service-category-revenue', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), reports_controller_1.getServiceCategoryRevenueReport);
router.get('/reports/admission-revenue-summary', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), reports_controller_1.getAdmissionRevenueSummary);
// --- ADMISSION SETTLEMENT REPORTS ---
router.get('/reports/admission-settlement', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), admissionSettlement_controller_1.getAdmissionSettlementReport);
// --- MULTIPLE PAYMENTS ---
router.post('/admissions/:id/payments/multiple', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), admissionSettlement_controller_1.addMultiplePayments);
// --- DOCTOR SERVICE ASSIGNMENT BY WARD/ROOM ---
router.post('/wards/assign-doctor-service', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR', 'MANAGER']), admissionSettlement_controller_1.assignDoctorServiceRule);
router.get('/wards/:ward/:roomNumber/doctor-rules', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), admissionSettlement_controller_1.getDoctorServiceRulesByWard);
// --- INVENTORY ---
router.post('/inventory/items', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), inventory_controller_1.createInventoryItem);
router.get('/inventory/items', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), inventory_controller_1.listInventoryItems);
router.post('/inventory/items/:id/stock', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), inventory_controller_1.addStockToItem);
// --- SHIFTS & HANDOVERS ---
router.post('/shifts/open', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ADMINISTRATOR']), hmsShift_controller_1.openShift);
router.get('/shifts/current', auth_1.authenticate, hmsShift_controller_1.getCurrentShift);
router.post('/shifts/:id/handover', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ADMINISTRATOR']), hmsShift_controller_1.handoverShift);
router.get('/shifts/handovers', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), hmsShift_controller_1.listHandovers);
// --- ANALYTICS ---
router.get('/analytics/clinic-capacity', auth_1.authenticate, (0, rbac_1.checkPermission)(['MANAGER', 'ADMINISTRATOR', 'ACCOUNTANT']), analytics_controller_1.getClinicCapacity);
router.get('/analytics/daily-revenue', auth_1.authenticate, (0, rbac_1.checkPermission)(['MANAGER', 'ADMINISTRATOR', 'ACCOUNTANT']), analytics_controller_1.getDailyRevenueSummary);
exports.default = router;
