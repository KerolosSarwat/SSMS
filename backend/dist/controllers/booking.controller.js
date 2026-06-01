"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAppointmentTicket = exports.getClinicCapacity = exports.bookAppointment = exports.getAvailableSlots = exports.getDoctorsByClinic = exports.getServicesByClinic = exports.getClinics = void 0;
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
// Get all available clinics
const getClinics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const clinics = yield prisma_1.prisma.clinic.findMany({
            select: {
                id: true,
                name: true,
                maxBookingsPerDay: true,
            },
            orderBy: {
                name: 'asc',
            },
        });
        return res.status(200).json(clinics);
    }
    catch (error) {
        console.error('Get clinics error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getClinics = getClinics;
// Get services for a specific clinic
const getServicesByClinic = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const clinicId = parseInt(req.params.clinicId);
        if (isNaN(clinicId)) {
            return res.status(400).json({ error: 'Invalid clinic ID' });
        }
        const services = yield prisma_1.prisma.service.findMany({
            where: {
                clinics: {
                    some: {
                        id: clinicId,
                    },
                },
            },
            select: {
                id: true,
                name: true,
                type: true,
                durationMins: true,
                price: true,
            },
            orderBy: {
                name: 'asc',
            },
        });
        return res.status(200).json(services);
    }
    catch (error) {
        console.error('Get services error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getServicesByClinic = getServicesByClinic;
// Get doctors for a specific clinic
const getDoctorsByClinic = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const clinicId = parseInt(req.params.clinicId);
        if (isNaN(clinicId)) {
            return res.status(400).json({ error: 'Invalid clinic ID' });
        }
        const doctors = yield prisma_1.prisma.doctor.findMany({
            where: {
                clinicId,
            },
            select: {
                id: true,
                name: true,
                schedules: {
                    select: {
                        dayOfWeek: true,
                        startTime: true,
                        endTime: true,
                    },
                },
            },
            orderBy: {
                name: 'asc',
            },
        });
        return res.status(200).json(doctors);
    }
    catch (error) {
        console.error('Get doctors error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getDoctorsByClinic = getDoctorsByClinic;
// Get available time slots for a doctor on a specific date
const getAvailableSlots = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doctorId = parseInt(req.query.doctorId);
        const dateStr = req.query.date;
        if (isNaN(doctorId) || !dateStr) {
            return res.status(400).json({ error: 'Doctor ID and date are required' });
        }
        const date = new Date(dateStr);
        const dayOfWeek = date.getDay();
        // Get doctor's schedule for this day
        const schedule = yield prisma_1.prisma.schedule.findFirst({
            where: {
                doctorId,
                dayOfWeek,
            },
        });
        if (!schedule) {
            return res.status(200).json({ slots: [] });
        }
        // Get existing appointments for this doctor on this date
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        const existingAppointments = yield prisma_1.prisma.appointment.findMany({
            where: {
                doctorId,
                startTime: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
                status: {
                    not: 'CANCELLED',
                },
            },
            select: {
                startTime: true,
                endTime: true,
            },
        });
        // Generate time slots (30-minute intervals)
        const slots = [];
        const scheduleStart = new Date(schedule.startTime);
        const scheduleEnd = new Date(schedule.endTime);
        const startHour = scheduleStart.getUTCHours();
        const startMinute = scheduleStart.getUTCMinutes();
        const endHour = scheduleEnd.getUTCHours();
        const endMinute = scheduleEnd.getUTCMinutes();
        let currentTime = new Date(date);
        currentTime.setHours(startHour, startMinute, 0, 0);
        const endTime = new Date(date);
        endTime.setHours(endHour, endMinute, 0, 0);
        while (currentTime < endTime) {
            const slotEnd = new Date(currentTime);
            slotEnd.setMinutes(slotEnd.getMinutes() + 30);
            // Check if this slot overlaps with any existing appointment
            const isBooked = existingAppointments.some((apt) => {
                return ((currentTime >= apt.startTime && currentTime < apt.endTime) ||
                    (slotEnd > apt.startTime && slotEnd <= apt.endTime));
            });
            if (!isBooked) {
                slots.push({
                    startTime: currentTime.toISOString(),
                    endTime: slotEnd.toISOString(),
                    available: true,
                });
            }
            currentTime.setMinutes(currentTime.getMinutes() + 30);
        }
        return res.status(200).json({ slots });
    }
    catch (error) {
        console.error('Get available slots error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAvailableSlots = getAvailableSlots;
// Generate unique reservation number
const generateReservationNumber = () => __awaiter(void 0, void 0, void 0, function* () {
    const year = new Date().getFullYear();
    const count = yield prisma_1.prisma.appointment.count();
    const nextNumber = (count + 1).toString().padStart(5, '0');
    return `RES-${year}-${nextNumber}`;
});
// Book appointment schema
const bookAppointmentSchema = zod_1.z.object({
    patientFirstName: zod_1.z.string().min(1, 'First name is required'),
    patientLastName: zod_1.z.string().min(1, 'Last name is required'),
    patientDateOfBirth: zod_1.z.string().optional(),
    patientPhone: zod_1.z.string().optional(),
    patientEmail: zod_1.z.string().email().optional().or(zod_1.z.literal('')),
    clinicId: zod_1.z.number(),
    serviceIds: zod_1.z.array(zod_1.z.number()).min(1, 'At least one service is required'),
    serviceQuantities: zod_1.z.record(zod_1.z.string(), zod_1.z.number().int().min(1)).optional(),
    doctorId: zod_1.z.number(),
    notes: zod_1.z.string().optional(),
    externalPartyId: zod_1.z.number().optional(),
    paidAmount: zod_1.z.number().min(0).optional(),
    startTime: zod_1.z.string().optional(),
});
// Book appointment
const bookAppointment = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f;
    try {
        const data = bookAppointmentSchema.parse(req.body);
        // Guard: make sure the user from the JWT actually exists in the DB.
        // Stale tokens (e.g. after a DB reset) would otherwise cause a cryptic
        // FK constraint failure deep inside the transaction.
        if ((_a = req.user) === null || _a === void 0 ? void 0 : _a.id) {
            const userExists = yield prisma_1.prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true } });
            if (!userExists) {
                return res.status(401).json({ error: 'Session expired — please log in again.' });
            }
        }
        // Execute the entire booking process within a transaction to guarantee data integrity and prevent race conditions
        const result = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b, _c;
            // Get all selected services to calculate total duration and prices
            const services = yield tx.service.findMany({
                where: { id: { in: data.serviceIds } },
            });
            if (services.length !== data.serviceIds.length) {
                throw new Error('One or more services not found');
            }
            // Lock the clinic for update to serialize parallel bookings for the same clinic
            const lockedClinics = yield tx.$queryRaw `
                SELECT id, max_bookings_per_day, name FROM clinics WHERE id = ${data.clinicId} FOR UPDATE
            `;
            if (!lockedClinics || lockedClinics.length === 0) {
                throw new Error('Clinic not found');
            }
            const clinic = lockedClinics[0];
            // Use provided start time or default to now
            const startTime = data.startTime ? new Date(data.startTime) : new Date();
            const totalDurationMins = services.reduce((sum, s) => sum + s.durationMins, 0);
            const endTime = new Date(startTime);
            endTime.setMinutes(endTime.getMinutes() + totalDurationMins);
            // Calculate date boundaries to determine daily capacity and correct queue number
            const startOfDay = new Date(startTime);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(startTime);
            endOfDay.setHours(23, 59, 59, 999);
            // Check current active appointments count for this clinic today
            const currentDayCount = yield tx.appointment.count({
                where: {
                    clinicId: data.clinicId,
                    startTime: { gte: startOfDay, lte: endOfDay },
                    status: { not: 'CANCELLED' }
                }
            });
            // Enforce capacity bounds
            if (currentDayCount >= clinic.max_bookings_per_day) {
                throw new Error(`The ${clinic.name} clinic has reached its maximum daily capacity of ${clinic.max_bookings_per_day} patients.`);
            }
            // Generate daily sequential queue number
            const queueNumber = currentDayCount + 1;
            // Generate MRN for patient
            const patientCount = yield tx.patient.count();
            const mrn = `MRN-${(patientCount + 1).toString().padStart(6, '0')}`;
            // Create patient
            const patient = yield tx.patient.create({
                data: {
                    firstName: data.patientFirstName,
                    lastName: data.patientLastName,
                    dateOfBirth: data.patientDateOfBirth ? new Date(data.patientDateOfBirth) : null,
                    phone: data.patientPhone,
                    email: data.patientEmail || null,
                    mRN: mrn,
                    externalPartyId: data.externalPartyId,
                },
            });
            // Generate reservation number (Global Ticket ID)
            const year = new Date().getFullYear();
            const appointmentCount = yield tx.appointment.count();
            const nextGlobalNumber = (appointmentCount + 1).toString().padStart(5, '0');
            const reservationNumber = `RES-${year}-${nextGlobalNumber}`;
            // Create appointment with services + generated queue number
            const appointment = yield tx.appointment.create({
                data: {
                    patientId: patient.id,
                    doctorId: data.doctorId,
                    clinicId: data.clinicId,
                    startTime,
                    endTime,
                    status: 'CONFIRMED',
                    notes: data.notes,
                    createdByUserId: (_a = req.user) === null || _a === void 0 ? void 0 : _a.id,
                    reservationNumber,
                    queueNumber,
                    services: {
                        create: services.map((service) => {
                            var _a, _b;
                            const qty = (_b = (_a = data.serviceQuantities) === null || _a === void 0 ? void 0 : _a[String(service.id)]) !== null && _b !== void 0 ? _b : 1;
                            return {
                                serviceId: service.id,
                                price: service.price,
                                quantity: qty,
                            };
                        }),
                    },
                },
                include: {
                    patient: {
                        include: {
                            externalParty: true
                        }
                    },
                    doctor: true,
                    clinic: true,
                    services: {
                        include: {
                            service: true,
                        },
                    },
                    createdBy: true,
                },
            });
            // Calculate total amount (after discount)
            const totalServiceAmount = services.reduce((sum, s) => {
                var _a, _b;
                const qty = (_b = (_a = data.serviceQuantities) === null || _a === void 0 ? void 0 : _a[String(s.id)]) !== null && _b !== void 0 ? _b : 1;
                return sum + Number(s.price) * qty;
            }, 0);
            let totalAmount = totalServiceAmount;
            if (patient.externalPartyId) {
                const externalParty = yield tx.externalParty.findUnique({ where: { id: patient.externalPartyId } });
                if (externalParty) {
                    const discountRate = Number(externalParty.discountRate);
                    totalAmount = totalServiceAmount * (1 - discountRate / 100);
                }
            }
            // Create invoice with partial payment support
            const paidAmount = (_b = data.paidAmount) !== null && _b !== void 0 ? _b : 0;
            let invoiceStatus = 'PENDING';
            if (paidAmount > 0 && paidAmount >= totalAmount) {
                invoiceStatus = 'PAID';
            }
            else if (paidAmount > 0) {
                invoiceStatus = 'PARTIALLY_PAID';
            }
            const invoice = yield tx.invoice.create({
                data: Object.assign({ appointmentId: appointment.id, patientId: patient.id, amount: totalAmount, paidAmount: paidAmount, status: invoiceStatus, paymentMethod: paidAmount > 0 ? 'CASH' : null }, (paidAmount > 0 && ((_c = req.user) === null || _c === void 0 ? void 0 : _c.id) ? {
                    payments: {
                        create: {
                            amount: paidAmount,
                            paymentMethod: 'CASH',
                            collectedByUserId: req.user.id,
                        }
                    }
                } : {})),
            });
            return { appointment, invoice, totalAmount, paidAmount, invoiceStatus };
        }));
        console.log('Booking created:', {
            appointmentId: result.appointment.id,
            patientId: result.appointment.patient.id,
            servicesCount: result.appointment.services.length,
            hasExternalParty: !!result.appointment.patient.externalParty,
            externalPartyName: (_b = result.appointment.patient.externalParty) === null || _b === void 0 ? void 0 : _b.name,
            discountRate: (_c = result.appointment.patient.externalParty) === null || _c === void 0 ? void 0 : _c.discountRate,
            invoiceId: result.invoice.id,
            totalAmount: result.totalAmount,
            paidAmount: result.paidAmount,
            invoiceStatus: result.invoiceStatus,
            queueNumber: result.appointment.queueNumber,
        });
        return res.status(201).json(Object.assign(Object.assign({}, result.appointment), { invoice: result.invoice }));
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        // Capacity exceeded: surface as 409 Conflict with the user-readable message
        if ((_d = error === null || error === void 0 ? void 0 : error.message) === null || _d === void 0 ? void 0 : _d.includes('maximum daily capacity')) {
            return res.status(409).json({ error: error.message });
        }
        // FK violation on created_by_user_id — stale token with a non-existent user
        if ((error === null || error === void 0 ? void 0 : error.code) === 'P2003' && ((_f = (_e = error === null || error === void 0 ? void 0 : error.meta) === null || _e === void 0 ? void 0 : _e.field_name) === null || _f === void 0 ? void 0 : _f.includes('created_by_user_id'))) {
            return res.status(401).json({ error: 'Session expired — please log in again.' });
        }
        console.error('Book appointment error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.bookAppointment = bookAppointment;
// Get today's capacity for all clinics
const getClinicCapacity = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const now = new Date();
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);
        const clinics = yield prisma_1.prisma.clinic.findMany({
            select: {
                id: true,
                name: true,
                maxBookingsPerDay: true,
                appointments: {
                    where: {
                        startTime: { gte: startOfDay, lte: endOfDay },
                        status: { not: 'CANCELLED' },
                    },
                    select: { id: true },
                },
            },
            orderBy: { name: 'asc' },
        });
        const result = clinics.map((c) => ({
            id: c.id,
            name: c.name,
            maxBookingsPerDay: c.maxBookingsPerDay,
            todayCount: c.appointments.length,
        }));
        return res.status(200).json(result);
    }
    catch (error) {
        console.error('Get clinic capacity error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getClinicCapacity = getClinicCapacity;
// Get appointment ticket details
const getAppointmentTicket = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const appointmentId = parseInt(req.params.id);
        if (isNaN(appointmentId)) {
            return res.status(400).json({ error: 'Invalid appointment ID' });
        }
        const appointment = yield prisma_1.prisma.appointment.findUnique({
            where: { id: appointmentId },
            include: {
                patient: {
                    include: {
                        externalParty: true
                    }
                },
                doctor: true,
                clinic: true,
                services: {
                    include: {
                        service: true,
                    },
                },
                createdBy: true,
            },
        });
        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        return res.status(200).json(appointment);
    }
    catch (error) {
        console.error('Get appointment ticket error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAppointmentTicket = getAppointmentTicket;
