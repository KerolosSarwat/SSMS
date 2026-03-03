import { Router } from 'express';
import {
    getDoctorSchedules,
    createSchedule,
    updateSchedule,
    deleteSchedule,
} from '../controllers/schedule.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();

// All routes require authentication and ADMINISTRATOR role
router.get('/doctor/:doctorId', authenticate, checkPermission(['ADMINISTRATOR']), getDoctorSchedules);
router.post('/', authenticate, checkPermission(['ADMINISTRATOR']), createSchedule);
router.put('/:id', authenticate, checkPermission(['ADMINISTRATOR']), updateSchedule);
router.delete('/:id', authenticate, checkPermission(['ADMINISTRATOR']), deleteSchedule);

export default router;
