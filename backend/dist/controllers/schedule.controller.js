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
exports.deleteSchedule = exports.updateSchedule = exports.createSchedule = exports.getDoctorSchedules = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const scheduleSchema = zod_1.z.object({
    doctorId: zod_1.z.number().int().positive('Doctor ID must be valid'),
    dayOfWeek: zod_1.z.number().int().min(0).max(6, 'Day of week must be between 0 (Sunday) and 6 (Saturday)'),
    startTime: zod_1.z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Start time must be in HH:MM format'),
    endTime: zod_1.z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'End time must be in HH:MM format'),
});
// Get all schedules for a specific doctor
const getDoctorSchedules = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doctorId = parseInt(req.params.doctorId);
        if (isNaN(doctorId)) {
            return res.status(400).json({ error: 'Invalid doctor ID' });
        }
        const schedules = yield prisma_1.prisma.schedule.findMany({
            where: { doctorId },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        });
        return res.json(schedules);
    }
    catch (error) {
        console.error('Get doctor schedules error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getDoctorSchedules = getDoctorSchedules;
// Create a new schedule
const createSchedule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = scheduleSchema.parse(req.body);
        // Verify doctor exists
        const doctor = yield prisma_1.prisma.doctor.findUnique({
            where: { id: data.doctorId },
        });
        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }
        // Convert time strings to DateTime objects
        const startTime = new Date(`1970-01-01T${data.startTime}:00Z`);
        const endTime = new Date(`1970-01-01T${data.endTime}:00Z`);
        // Validate end time is after start time
        if (endTime <= startTime) {
            return res.status(400).json({ error: 'End time must be after start time' });
        }
        // Check for overlapping schedules on the same day
        const overlapping = yield prisma_1.prisma.schedule.findFirst({
            where: {
                doctorId: data.doctorId,
                dayOfWeek: data.dayOfWeek,
                OR: [
                    {
                        AND: [
                            { startTime: { lte: startTime } },
                            { endTime: { gt: startTime } },
                        ],
                    },
                    {
                        AND: [
                            { startTime: { lt: endTime } },
                            { endTime: { gte: endTime } },
                        ],
                    },
                ],
            },
        });
        if (overlapping) {
            return res.status(400).json({ error: 'Schedule overlaps with existing schedule for this day' });
        }
        const schedule = yield prisma_1.prisma.schedule.create({
            data: {
                doctorId: data.doctorId,
                dayOfWeek: data.dayOfWeek,
                startTime,
                endTime,
            },
        });
        return res.status(201).json(schedule);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Create schedule error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createSchedule = createSchedule;
// Update an existing schedule
const updateSchedule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        const data = scheduleSchema.parse(req.body);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid schedule ID' });
        }
        // Check if schedule exists
        const existingSchedule = yield prisma_1.prisma.schedule.findUnique({
            where: { id },
        });
        if (!existingSchedule) {
            return res.status(404).json({ error: 'Schedule not found' });
        }
        // Convert time strings to DateTime objects
        const startTime = new Date(`1970-01-01T${data.startTime}:00Z`);
        const endTime = new Date(`1970-01-01T${data.endTime}:00Z`);
        // Validate end time is after start time
        if (endTime <= startTime) {
            return res.status(400).json({ error: 'End time must be after start time' });
        }
        // Check for overlapping schedules (excluding current schedule)
        const overlapping = yield prisma_1.prisma.schedule.findFirst({
            where: {
                id: { not: id },
                doctorId: data.doctorId,
                dayOfWeek: data.dayOfWeek,
                OR: [
                    {
                        AND: [
                            { startTime: { lte: startTime } },
                            { endTime: { gt: startTime } },
                        ],
                    },
                    {
                        AND: [
                            { startTime: { lt: endTime } },
                            { endTime: { gte: endTime } },
                        ],
                    },
                ],
            },
        });
        if (overlapping) {
            return res.status(400).json({ error: 'Schedule overlaps with existing schedule for this day' });
        }
        const schedule = yield prisma_1.prisma.schedule.update({
            where: { id },
            data: {
                doctorId: data.doctorId,
                dayOfWeek: data.dayOfWeek,
                startTime,
                endTime,
            },
        });
        return res.json(schedule);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Update schedule error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateSchedule = updateSchedule;
// Delete a schedule
const deleteSchedule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid schedule ID' });
        }
        const schedule = yield prisma_1.prisma.schedule.findUnique({
            where: { id },
        });
        if (!schedule) {
            return res.status(404).json({ error: 'Schedule not found' });
        }
        yield prisma_1.prisma.schedule.delete({
            where: { id },
        });
        return res.json({ message: 'Schedule deleted successfully' });
    }
    catch (error) {
        console.error('Delete schedule error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.deleteSchedule = deleteSchedule;
