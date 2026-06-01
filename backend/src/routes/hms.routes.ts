import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';
import {
    createAdmission,
    getActiveAdmissions,
    getAdmissionDetails,
    dischargeAdmission,
    getAdmissions,
    updateSurgeryTeam
} from '../controllers/hmsAdmission.controller';
import { getBeds, createBed, updateBedStatus, getRooms, createRoom, updateRoom, deleteRoom } from '../controllers/hmsBed.controller';
import {
    getSurgeryPackages,
    createSurgeryPackage,
    updateSurgeryPackage,
    deleteSurgeryPackage,
    getVisitingDoctors,
    createVisitingDoctor,
    getSurgeryRoles,
    createSurgeryRole,
    updateSurgeryRole,
    deleteSurgeryRole
} from '../controllers/hmsSurgery.controller';
import {
    getHmsServices,
    createHmsService,
    updateHmsService,
    deleteHmsService,
    getServiceRules,
    createServiceRule,
    updateServiceRule,
    deleteServiceRule,
    createServiceCharge,
    getAdmissionCharges,
    voidServiceCharge,
    calculateDoctorRevenueApi
} from '../controllers/hmsService.controller';
import { addCharge, getCharges, voidCharge } from '../controllers/hmsCharge.controller';
import { addPayment, addExtraCharge, updateExtraCharge, deleteExtraCharge } from '../controllers/hmsPayment.controller';
import {
    getCashFlowReport,
    getInHouseDebtReport,
    getPackageProfitabilityReport,
    getSurgeonSettlementReport,
    toggleSurgeonCommissionStatus,
    getInsuranceRevenueReport,
    getDailyCashierSummary,
    getOccupancyStatistics
} from '../controllers/hmsReport.controller';
import {
    getAdmissionSettlementReport,
    addMultiplePayments,
    assignDoctorServiceRule,
    getDoctorServiceRulesByWard
} from '../controllers/admissionSettlement.controller';
import {
    getDoctorRevenueReport,
    getDoctorRevenueDetails,
    getServiceCategoryRevenueReport,
    getAdmissionRevenueSummary
} from '../controllers/reports.controller';
import {
    createInventoryItem,
    listInventoryItems,
    addStockToItem
} from '../controllers/inventory.controller';
import {
    openShift,
    getCurrentShift,
    handoverShift,
    listHandovers
} from '../controllers/hmsShift.controller';
import {
    getClinicCapacity,
    getDailyRevenueSummary
} from '../controllers/analytics.controller';

const router = Router();

// --- BEDS & ROOMS ---
router.get('/beds', authenticate, getBeds);
router.get('/rooms', authenticate, getRooms);
router.post('/rooms', authenticate, checkPermission(['ADMINISTRATOR', 'MANAGER']), createRoom);
router.put('/rooms/:ward/:roomNumber', authenticate, checkPermission(['ADMINISTRATOR', 'MANAGER']), updateRoom);
router.delete('/rooms/:ward/:roomNumber', authenticate, checkPermission(['ADMINISTRATOR', 'MANAGER']), deleteRoom);
router.post('/beds', authenticate, checkPermission(['ADMINISTRATOR', 'MANAGER']), createBed);
router.patch('/beds/:id/status', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR', 'MANAGER']), updateBedStatus);

// --- SURGERY PACKAGES & VISITING DOCTORS ---
router.get('/surgery-packages', authenticate, getSurgeryPackages);
router.post('/surgery-packages', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), createSurgeryPackage);
router.put('/surgery-packages/:id', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), updateSurgeryPackage);
router.delete('/surgery-packages/:id', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), deleteSurgeryPackage);

router.get('/visiting-doctors', authenticate, getVisitingDoctors);
router.post('/visiting-doctors', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR', 'MANAGER']), createVisitingDoctor);

router.get('/surgery-roles', authenticate, getSurgeryRoles);
router.post('/surgery-roles', authenticate, checkPermission(['ADMINISTRATOR', 'MANAGER']), createSurgeryRole);
router.put('/surgery-roles/:id', authenticate, checkPermission(['ADMINISTRATOR', 'MANAGER']), updateSurgeryRole);
router.delete('/surgery-roles/:id', authenticate, checkPermission(['ADMINISTRATOR', 'MANAGER']), deleteSurgeryRole);

// --- HMS SERVICES (Labs, Rays, etc.) ---
router.get('/services', authenticate, getHmsServices);
router.post('/services', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), createHmsService);
router.put('/services/:id', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), updateHmsService);
router.delete('/services/:id', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), deleteHmsService);

// --- HMS SERVICE DOCTOR RULES ---
router.get('/services/:serviceId/rules', authenticate, getServiceRules);
router.post('/services/:serviceId/rules', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), createServiceRule);
router.put('/services/rules/:id', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), updateServiceRule);
router.delete('/services/rules/:id', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), deleteServiceRule);

// --- DOCTOR REVENUE CALCULATION ---
router.post('/services/calculate-revenue', authenticate, calculateDoctorRevenueApi);

// --- ADMISSIONS ---
router.post('/admissions', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR']), createAdmission);
router.get('/admissions/active', authenticate, getActiveAdmissions);
router.get('/admissions/:id', authenticate, getAdmissionDetails);
router.patch('/admissions/:id/discharge', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR']), dischargeAdmission);
router.patch('/admissions/:id/team-split', authenticate, checkPermission(['ADMINISTRATOR', 'ACCOUNTANT']), updateSurgeryTeam);
router.get('/admissions', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR', 'REVIEWER']), getAdmissions);

// --- PAYMENTS & EXTRA CHARGES ---
router.post('/admissions/:id/payments', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), addPayment);
router.post('/admissions/:id/extra-charges', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), addExtraCharge);
router.put('/extra-charges/:id', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), updateExtraCharge);
router.delete('/extra-charges/:id', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), deleteExtraCharge);

// --- NEW TRANSACTIONAL CHARGES ---
router.post('/admissions/:id/charges', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), addCharge);
router.get('/admissions/:id/charges', authenticate, getCharges);
router.post('/admissions/:id/charges/:chargeId/void', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR']), voidCharge);

// --- SERVICE CHARGE RECORDING ---
router.post('/admissions/:admissionId/charges', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), createServiceCharge);
router.get('/admissions/:admissionId/charges', authenticate, getAdmissionCharges);
router.post('/charges/:chargeId/void', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR']), voidServiceCharge);

// --- REPORTS ---
router.get('/reports/test', (req, res) => res.json({ message: 'Reports route working' }));
router.get('/reports/simple', (req, res) => res.json({ message: 'Simple test route' }));
router.get('/reports/cash-flow', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getCashFlowReport);
router.get('/reports/in-house-debt', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getInHouseDebtReport);
router.get('/reports/package-profitability', authenticate, checkPermission(['MANAGER', 'ADMINISTRATOR']), getPackageProfitabilityReport);
router.get('/reports/surgeon-settlement', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getSurgeonSettlementReport);
router.post('/reports/surgeon-settlement/toggle', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), toggleSurgeonCommissionStatus);
router.get('/reports/insurance-revenue', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getInsuranceRevenueReport);
router.get('/reports/daily-cashier-summary', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getDailyCashierSummary);
router.get('/reports/occupancy-statistics', authenticate, checkPermission(['MANAGER', 'ADMINISTRATOR']), getOccupancyStatistics);
router.get('/reports/doctor-revenue', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getDoctorRevenueReport);

// --- NEW DOCTOR REVENUE REPORTS ---
router.get('/reports/doctor-revenue-detailed', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getDoctorRevenueDetails);
router.get('/reports/doctor-revenue-details', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getDoctorRevenueDetails);
router.get('/reports/service-category-revenue', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getServiceCategoryRevenueReport);
router.get('/reports/admission-revenue-summary', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getAdmissionRevenueSummary);

// --- ADMISSION SETTLEMENT REPORTS ---
router.get('/reports/admission-settlement', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getAdmissionSettlementReport);

// --- MULTIPLE PAYMENTS ---
router.post('/admissions/:id/payments/multiple', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), addMultiplePayments);

// --- DOCTOR SERVICE ASSIGNMENT BY WARD/ROOM ---
router.post('/wards/assign-doctor-service', authenticate, checkPermission(['ADMINISTRATOR', 'MANAGER']), assignDoctorServiceRule);
router.get('/wards/:ward/:roomNumber/doctor-rules', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), getDoctorServiceRulesByWard);

// --- INVENTORY ---
router.post('/inventory/items', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), createInventoryItem);
router.get('/inventory/items', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), listInventoryItems);
router.post('/inventory/items/:id/stock', authenticate, checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR']), addStockToItem);

// --- SHIFTS & HANDOVERS ---
router.post('/shifts/open', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR']), openShift);
router.get('/shifts/current', authenticate, getCurrentShift);
router.post('/shifts/:id/handover', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR']), handoverShift);
router.get('/shifts/handovers', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), listHandovers);

// --- ANALYTICS ---
router.get('/analytics/clinic-capacity', authenticate, checkPermission(['MANAGER', 'ADMINISTRATOR', 'ACCOUNTANT']), getClinicCapacity);
router.get('/analytics/daily-revenue', authenticate, checkPermission(['MANAGER', 'ADMINISTRATOR', 'ACCOUNTANT']), getDailyRevenueSummary);

export default router;
