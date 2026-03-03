import { Router } from 'express';
import {
    getClinics,
    getServicesByClinic,
    getDoctorsByClinic,
    getAvailableSlots,
    bookAppointment,
    getAppointmentTicket,
    getClinicCapacity,
} from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All booking routes require authentication
router.use(authenticate);

router.get('/clinics', getClinics);
router.get('/services/:clinicId', getServicesByClinic);
router.get('/doctors/:clinicId', getDoctorsByClinic);
router.get('/available-slots', getAvailableSlots);
router.post('/book', bookAppointment);
router.get('/ticket/:id', getAppointmentTicket);
router.get('/clinic-capacity', getClinicCapacity);

export default router;
