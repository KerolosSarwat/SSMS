import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';
import {
    createDoctor,
    updateDoctor,
    getAllDoctors,
    createService,
    updateService,
    getAllServices,
    getAllClinics,
    createClinic,
    updateClinic,
    assignRevenue,
    assignBulkRevenue,
    getRevenueSettings
} from '../controllers/admin.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Read-only role list — can view doctors, clinics, services for reports
const READ_ROLES = ['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER'];
const ADMIN_ONLY = ['ADMINISTRATOR'];

// Doctors — GET is open to all authenticated users (Receptionist needs it for HMS admissions)
router.get('/doctors', getAllDoctors);
router.post('/doctors', checkPermission(ADMIN_ONLY), createDoctor);
router.put('/doctors/:id', checkPermission(ADMIN_ONLY), updateDoctor);

// Services
router.get('/services', checkPermission(READ_ROLES), getAllServices);
router.post('/services', checkPermission(ADMIN_ONLY), createService);
router.put('/services/:id', checkPermission(ADMIN_ONLY), updateService);

// Revenue
router.get('/revenue', checkPermission(READ_ROLES), getRevenueSettings);
router.post('/revenue/bulk', checkPermission(ADMIN_ONLY), assignBulkRevenue);
router.post('/revenue', checkPermission(ADMIN_ONLY), assignRevenue);

// Clinics
router.get('/clinics', checkPermission(READ_ROLES), getAllClinics);
router.post('/clinics', checkPermission(ADMIN_ONLY), createClinic);
router.put('/clinics/:id', checkPermission(ADMIN_ONLY), updateClinic);

export default router;
