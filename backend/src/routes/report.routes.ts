import { Router } from 'express';
import {
    getAllReservations,
    cancelAppointment,
    getReceptionistReport,
    getAllReceptionists,
    getSummaryReport,
    getDetailedReport,
    getDoctorRevenueReport,
    getDoctorSalaryReport,
    getExternalPartyReport,
} from '../controllers/report.controller';
import { checkPermission } from '../middleware/rbac';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication and ACCOUNTANT, MANAGER, or ADMINISTRATOR role
router.get(
    '/reservations',
    authenticate,
    checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR', 'REVIEWER']),
    getAllReservations
);

router.put(
    '/reservations/:id/cancel',
    authenticate,
    checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']),
    cancelAppointment
);

router.get(
    '/receptionists',
    authenticate,
    checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR', 'REVIEWER']),
    getAllReceptionists
);

router.get(
    '/receptionists/:id',
    authenticate,
    checkPermission(['ACCOUNTANT', 'MANAGER', 'ADMINISTRATOR', 'REVIEWER']),
    getReceptionistReport
);

// Summary report — all clinics aggregated metrics (excludes RECEPTIONIST)
router.get(
    '/summary',
    authenticate,
    checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']),
    getSummaryReport
);

// Detailed report — patient-level data for a specific clinic (excludes RECEPTIONIST)
router.get(
    '/detailed',
    authenticate,
    checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']),
    getDetailedReport
);

// Doctor Revenue Report
router.get(
    '/doctor-revenue',
    authenticate,
    checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']),
    getDoctorRevenueReport
);

// Doctor Salary Detailed Report
router.get(
    '/doctor-salary',
    authenticate,
    checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']),
    getDoctorSalaryReport
);

// External Party Settlement Report
router.get(
    '/external-party',
    authenticate,
    checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']),
    getExternalPartyReport
);

export default router;
