import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const scheduleSchema = z.object({
    doctorId: z.number().int().positive('Doctor ID must be valid'),
    dayOfWeek: z.number().int().min(0).max(6, 'Day of week must be between 0 (Sunday) and 6 (Saturday)'),
    startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Start time must be in HH:MM format'),
    endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'End time must be in HH:MM format'),
});

// Get all schedules for a specific doctor
export const getDoctorSchedules = async (req: Request, res: Response) => {
    try {
        const doctorId = parseInt(req.params.doctorId as string);

        if (isNaN(doctorId)) {
            return res.status(400).json({ error: 'Invalid doctor ID' });
        }

        const schedules = await prisma.schedule.findMany({
            where: { doctorId },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        });

        return res.json(schedules);
    } catch (error) {
        console.error('Get doctor schedules error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Create a new schedule
export const createSchedule = async (req: Request, res: Response) => {
    try {
        const data = scheduleSchema.parse(req.body);

        // Verify doctor exists
        const doctor = await prisma.doctor.findUnique({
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
        const overlapping = await prisma.schedule.findFirst({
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

        const schedule = await prisma.schedule.create({
            data: {
                doctorId: data.doctorId,
                dayOfWeek: data.dayOfWeek,
                startTime,
                endTime,
            },
        });

        return res.status(201).json(schedule);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Create schedule error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Update an existing schedule
export const updateSchedule = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const data = scheduleSchema.parse(req.body);

        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid schedule ID' });
        }

        // Check if schedule exists
        const existingSchedule = await prisma.schedule.findUnique({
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
        const overlapping = await prisma.schedule.findFirst({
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

        const schedule = await prisma.schedule.update({
            where: { id },
            data: {
                doctorId: data.doctorId,
                dayOfWeek: data.dayOfWeek,
                startTime,
                endTime,
            },
        });

        return res.json(schedule);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Update schedule error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Delete a schedule
export const deleteSchedule = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);

        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid schedule ID' });
        }

        const schedule = await prisma.schedule.findUnique({
            where: { id },
        });

        if (!schedule) {
            return res.status(404).json({ error: 'Schedule not found' });
        }

        await prisma.schedule.delete({
            where: { id },
        });

        return res.json({ message: 'Schedule deleted successfully' });
    } catch (error) {
        console.error('Delete schedule error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
