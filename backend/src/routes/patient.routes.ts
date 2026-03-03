import { Router } from 'express';
import { createPatient, getPatients, searchPatients } from '../controllers/patient.controller';
import { checkPermission } from '../middleware/rbac';
import { authenticate } from '../middleware/auth';

const router = Router();

// Retrieve all patients or search (Receptionist/Admin/Doctor/Accountant/Reviewer/Manager)
router.get('/', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR', 'DOCTOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER']), getPatients);
router.get('/search', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR', 'DOCTOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER']), searchPatients);

// Create new patient (Receptionist/Admin)
router.post('/', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR']), createPatient);

export default router;
