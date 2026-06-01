"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const booking_controller_1 = require("../controllers/booking.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// All booking routes require authentication
router.use(auth_1.authenticate);
router.get('/clinics', booking_controller_1.getClinics);
router.get('/services/:clinicId', booking_controller_1.getServicesByClinic);
router.get('/doctors/:clinicId', booking_controller_1.getDoctorsByClinic);
router.get('/available-slots', booking_controller_1.getAvailableSlots);
router.post('/book', booking_controller_1.bookAppointment);
router.get('/ticket/:id', booking_controller_1.getAppointmentTicket);
router.get('/clinic-capacity', booking_controller_1.getClinicCapacity);
exports.default = router;
