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
exports.getDoctorAvailability = exports.createAppointment = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const bookSchema = zod_1.z.object({
    clinicId: zod_1.z.number(),
    doctorId: zod_1.z.number(),
    serviceId: zod_1.z.number(),
    startTime: zod_1.z.string().datetime(), // ISO 8601
    patientId: zod_1.z.number()
});
const createAppointment = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { clinicId, doctorId, serviceId, startTime, patientId } = bookSchema.parse(req.body);
        const start = new Date(startTime);
        // Fetch service duration to calculate end time
        const service = yield prisma_1.prisma.service.findUnique({ where: { id: serviceId } });
        if (!service)
            return res.status(404).json({ error: "Service not found" });
        const end = new Date(start.getTime() + service.durationMins * 60000);
        // TRANSACTION: Ensure data integrity
        const result = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            var _a;
            // 1. Check Clinic Max Bookings Rule
            const startOfDay = new Date(start);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(start);
            endOfDay.setHours(23, 59, 59, 999);
            const dailyCount = yield tx.appointment.count({
                where: {
                    clinicId: clinicId,
                    startTime: { gte: startOfDay, lte: endOfDay },
                    status: { not: 'CANCELLED' }
                }
            });
            const clinic = yield tx.clinic.findUniqueOrThrow({ where: { id: clinicId } });
            if (dailyCount >= clinic.maxBookingsPerDay) {
                throw new Error("Clinic daily booking limit reached");
            }
            // 2. Check Doctor Availability (Overlaps)
            const collision = yield tx.appointment.findFirst({
                where: {
                    doctorId: doctorId,
                    status: { not: 'CANCELLED' },
                    OR: [
                        { startTime: { lt: end, gte: start } },
                        { endTime: { gt: start, lte: end } },
                        { startTime: { lte: start }, endTime: { gte: end } }
                    ]
                }
            });
            if (collision) {
                throw new Error("Doctor is already booked at this time");
            }
            // 3. Create Appointment
            return yield tx.appointment.create({
                data: {
                    clinicId,
                    doctorId,
                    serviceId,
                    patientId,
                    startTime: start,
                    endTime: end,
                    status: 'CONFIRMED',
                    createdByUserId: (_a = req.user) === null || _a === void 0 ? void 0 : _a.id
                }
            });
        }));
        return res.status(201).json(result);
    }
    catch (error) {
        console.error(error);
        return res.status(400).json({ error: error.message || "Booking failed" });
    }
});
exports.createAppointment = createAppointment;
const getDoctorAvailability = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { doctorId, date } = req.query;
        if (!doctorId || !date)
            return res.status(400).json({ error: "Missing doctorId or date" });
        const dId = parseInt(doctorId);
        const queryDate = new Date(date);
        const startOfDay = new Date(queryDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(queryDate);
        endOfDay.setHours(23, 59, 59, 999);
        // 1. Get Template Schedule
        // Note: In schema, dayOfWeek is 0-6.
        const dayOfWeek = queryDate.getDay();
        const schedule = yield prisma_1.prisma.schedule.findFirst({
            where: { doctorId: dId, dayOfWeek }
        });
        if (!schedule) {
            return res.json({ availableSlots: [], message: "Doctor not working on this day" });
        }
        // 2. Get Bookings
        const bookings = yield prisma_1.prisma.appointment.findMany({
            where: {
                doctorId: dId,
                startTime: { gte: startOfDay, lte: endOfDay },
                status: { not: 'CANCELLED' }
            },
            select: { startTime: true, endTime: true }
        });
        // 3. Compute Slots (Simple logic: 30 min slots)
        // This is a simplified version. Real logic handles dynamic service durations.
        const slots = [];
        let curr = new Date(queryDate);
        curr.setHours(schedule.startTime.getHours(), schedule.startTime.getMinutes(), 0, 0);
        const endWork = new Date(queryDate);
        endWork.setHours(schedule.endTime.getHours(), schedule.endTime.getMinutes(), 0, 0);
        while (curr < endWork) {
            const slotEnd = new Date(curr.getTime() + 30 * 60000); // 30 mins
            if (slotEnd > endWork)
                break;
            // Check overlap
            const isBooked = bookings.some((b) => {
                return (b.startTime < slotEnd && b.endTime > curr);
            });
            if (!isBooked) {
                slots.push({ startTime: new Date(curr), endTime: slotEnd });
            }
            curr = slotEnd;
        }
        return res.json({ schedule, bookings, availableSlots: slots });
    }
    catch (error) {
        return res.status(500).json({ error: "Failed to fetch availability" });
    }
});
exports.getDoctorAvailability = getDoctorAvailability;
