import { Router } from 'express';
import { createAppointment, getDoctorAvailability } from '../controllers/appointment.controller';
import { checkPermission } from '../middleware/rbac';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public or Authenticated ? Usually Authenticated
router.get('/availability', getDoctorAvailability);

// Protected: Receptionist or Admin only
router.post('/', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR']), createAppointment);

export default router;
