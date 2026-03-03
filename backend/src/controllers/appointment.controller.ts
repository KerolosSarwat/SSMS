import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const bookSchema = z.object({
    clinicId: z.number(),
    doctorId: z.number(),
    serviceId: z.number(),
    startTime: z.string().datetime(), // ISO 8601
    patientId: z.number()
});

export const createAppointment = async (req: Request, res: Response) => {
    try {
        const { clinicId, doctorId, serviceId, startTime, patientId } = bookSchema.parse(req.body);
        const start = new Date(startTime);

        // Fetch service duration to calculate end time
        const service = await prisma.service.findUnique({ where: { id: serviceId } });
        if (!service) return res.status(404).json({ error: "Service not found" });

        const end = new Date(start.getTime() + service.durationMins * 60000);

        // TRANSACTION: Ensure data integrity
        const result = await prisma.$transaction(async (tx: any) => {
            // 1. Check Clinic Max Bookings Rule
            const startOfDay = new Date(start); startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(start); endOfDay.setHours(23, 59, 59, 999);

            const dailyCount = await tx.appointment.count({
                where: {
                    clinicId: clinicId,
                    startTime: { gte: startOfDay, lte: endOfDay },
                    status: { not: 'CANCELLED' }
                }
            });

            const clinic = await tx.clinic.findUniqueOrThrow({ where: { id: clinicId } });
            if (dailyCount >= clinic.maxBookingsPerDay) {
                throw new Error("Clinic daily booking limit reached");
            }

            // 2. Check Doctor Availability (Overlaps)
            const collision = await tx.appointment.findFirst({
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
            return await tx.appointment.create({
                data: {
                    clinicId,
                    doctorId,
                    serviceId,
                    patientId,
                    startTime: start,
                    endTime: end,
                    status: 'CONFIRMED',
                    createdByUserId: req.user?.id
                }
            });
        });

        return res.status(201).json(result);
    } catch (error: any) {
        console.error(error);
        return res.status(400).json({ error: error.message || "Booking failed" });
    }
};

export const getDoctorAvailability = async (req: Request, res: Response) => {
    try {
        const { doctorId, date } = req.query;
        if (!doctorId || !date) return res.status(400).json({ error: "Missing doctorId or date" });

        const dId = parseInt(doctorId as string);
        const queryDate = new Date(date as string);

        const startOfDay = new Date(queryDate); startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(queryDate); endOfDay.setHours(23, 59, 59, 999);

        // 1. Get Template Schedule
        // Note: In schema, dayOfWeek is 0-6.
        const dayOfWeek = queryDate.getDay();
        const schedule = await prisma.schedule.findFirst({
            where: { doctorId: dId, dayOfWeek }
        });

        if (!schedule) {
            return res.json({ availableSlots: [], message: "Doctor not working on this day" });
        }

        // 2. Get Bookings
        const bookings = await prisma.appointment.findMany({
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
            if (slotEnd > endWork) break;

            // Check overlap
            const isBooked = bookings.some((b: { startTime: Date, endTime: Date }) => {
                return (b.startTime < slotEnd && b.endTime > curr);
            });

            if (!isBooked) {
                slots.push({ startTime: new Date(curr), endTime: slotEnd });
            }

            curr = slotEnd;
        }

        return res.json({ schedule, bookings, availableSlots: slots });

    } catch (error) {
        return res.status(500).json({ error: "Failed to fetch availability" });
    }
};
