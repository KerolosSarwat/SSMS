import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

// Get all available clinics
export const getClinics = async (req: Request, res: Response) => {
    try {
        const clinics = await prisma.clinic.findMany({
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
    } catch (error) {
        console.error('Get clinics error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Get services for a specific clinic
export const getServicesByClinic = async (req: Request, res: Response) => {
    try {
        const clinicId = parseInt(req.params.clinicId as string);

        if (isNaN(clinicId)) {
            return res.status(400).json({ error: 'Invalid clinic ID' });
        }

        const services = await prisma.service.findMany({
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
    } catch (error) {
        console.error('Get services error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Get doctors for a specific clinic
export const getDoctorsByClinic = async (req: Request, res: Response) => {
    try {
        const clinicId = parseInt(req.params.clinicId as string);

        if (isNaN(clinicId)) {
            return res.status(400).json({ error: 'Invalid clinic ID' });
        }

        const doctors = await prisma.doctor.findMany({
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
    } catch (error) {
        console.error('Get doctors error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Get available time slots for a doctor on a specific date
export const getAvailableSlots = async (req: Request, res: Response) => {
    try {
        const doctorId = parseInt(req.query.doctorId as string);
        const dateStr = req.query.date as string;

        if (isNaN(doctorId) || !dateStr) {
            return res.status(400).json({ error: 'Doctor ID and date are required' });
        }

        const date = new Date(dateStr);
        const dayOfWeek = date.getDay();

        // Get doctor's schedule for this day
        const schedule = await prisma.schedule.findFirst({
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

        const existingAppointments = await prisma.appointment.findMany({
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
                return (
                    (currentTime >= apt.startTime && currentTime < apt.endTime) ||
                    (slotEnd > apt.startTime && slotEnd <= apt.endTime)
                );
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
    } catch (error) {
        console.error('Get available slots error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Generate unique reservation number
const generateReservationNumber = async (): Promise<string> => {
    const year = new Date().getFullYear();
    const count = await prisma.appointment.count();
    const nextNumber = (count + 1).toString().padStart(5, '0');
    return `RES-${year}-${nextNumber}`;
};

// Book appointment schema
const bookAppointmentSchema = z.object({
    patientFirstName: z.string().min(1, 'First name is required'),
    patientLastName: z.string().min(1, 'Last name is required'),
    patientDateOfBirth: z.string().optional(),
    patientPhone: z.string().optional(),
    patientEmail: z.string().email().optional().or(z.literal('')),
    clinicId: z.number(),
    serviceIds: z.array(z.number()).min(1, 'At least one service is required'),
    serviceQuantities: z.record(z.string(), z.number().int().min(1)).optional(),
    doctorId: z.number(),
    notes: z.string().optional(),
    externalPartyId: z.number().optional(),
    paidAmount: z.number().min(0).optional(),
    startTime: z.string().optional(),
});

// Book appointment
export const bookAppointment = async (req: Request, res: Response) => {
    try {
        const data = bookAppointmentSchema.parse(req.body);

        // Guard: make sure the user from the JWT actually exists in the DB.
        // Stale tokens (e.g. after a DB reset) would otherwise cause a cryptic
        // FK constraint failure deep inside the transaction.
        if (req.user?.id) {
            const userExists = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true } });
            if (!userExists) {
                return res.status(401).json({ error: 'Session expired — please log in again.' });
            }
        }

        // Execute the entire booking process within a transaction to guarantee data integrity and prevent race conditions
        const result = await prisma.$transaction(async (tx) => {
            // Get all selected services to calculate total duration and prices
            const services = await tx.service.findMany({
                where: { id: { in: data.serviceIds } },
            });

            if (services.length !== data.serviceIds.length) {
                throw new Error('One or more services not found');
            }

            // Lock the clinic for update to serialize parallel bookings for the same clinic
            const lockedClinics = await tx.$queryRaw<{ id: number, max_bookings_per_day: number, name: string }[]>`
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
            const currentDayCount = await tx.appointment.count({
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
            const patientCount = await tx.patient.count();
            const mrn = `MRN-${(patientCount + 1).toString().padStart(6, '0')}`;

            // Create patient
            const patient = await tx.patient.create({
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
            const appointmentCount = await tx.appointment.count();
            const nextGlobalNumber = (appointmentCount + 1).toString().padStart(5, '0');
            const reservationNumber = `RES-${year}-${nextGlobalNumber}`;

            // Create appointment with services + generated queue number
            const appointment = await tx.appointment.create({
                data: {
                    patientId: patient.id,
                    doctorId: data.doctorId,
                    clinicId: data.clinicId,
                    startTime,
                    endTime,
                    status: 'CONFIRMED',
                    notes: data.notes,
                    createdByUserId: req.user?.id,
                    reservationNumber,
                    queueNumber,
                    services: {
                        create: services.map((service) => {
                            const qty = data.serviceQuantities?.[String(service.id)] ?? 1;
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
                const qty = data.serviceQuantities?.[String(s.id)] ?? 1;
                return sum + Number(s.price) * qty;
            }, 0);
            let totalAmount = totalServiceAmount;
            if (patient.externalPartyId) {
                const externalParty = await tx.externalParty.findUnique({ where: { id: patient.externalPartyId } });
                if (externalParty) {
                    const discountRate = Number(externalParty.discountRate);
                    totalAmount = totalServiceAmount * (1 - discountRate / 100);
                }
            }

            // Create invoice with partial payment support
            const paidAmount = data.paidAmount ?? 0;
            let invoiceStatus: 'PAID' | 'PARTIALLY_PAID' | 'PENDING' = 'PENDING';
            if (paidAmount > 0 && paidAmount >= totalAmount) {
                invoiceStatus = 'PAID';
            } else if (paidAmount > 0) {
                invoiceStatus = 'PARTIALLY_PAID';
            }

            const invoice = await tx.invoice.create({
                data: {
                    appointmentId: appointment.id,
                    patientId: patient.id,
                    amount: totalAmount,
                    paidAmount: paidAmount,
                    status: invoiceStatus,
                    paymentMethod: paidAmount > 0 ? 'CASH' : null,
                    ...(paidAmount > 0 && req.user?.id ? {
                        payments: {
                            create: {
                                amount: paidAmount,
                                paymentMethod: 'CASH',
                                collectedByUserId: req.user.id,
                            }
                        }
                    } : {})
                },
            });

            return { appointment, invoice, totalAmount, paidAmount, invoiceStatus };
        });

        console.log('Booking created:', {
            appointmentId: result.appointment.id,
            patientId: result.appointment.patient.id,
            servicesCount: result.appointment.services.length,
            hasExternalParty: !!result.appointment.patient.externalParty,
            externalPartyName: result.appointment.patient.externalParty?.name,
            discountRate: result.appointment.patient.externalParty?.discountRate,
            invoiceId: result.invoice.id,
            totalAmount: result.totalAmount,
            paidAmount: result.paidAmount,
            invoiceStatus: result.invoiceStatus,
            queueNumber: result.appointment.queueNumber,
        });

        return res.status(201).json({ ...result.appointment, invoice: result.invoice });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        // Capacity exceeded: surface as 409 Conflict with the user-readable message
        if (error?.message?.includes('maximum daily capacity')) {
            return res.status(409).json({ error: error.message });
        }
        // FK violation on created_by_user_id — stale token with a non-existent user
        if (error?.code === 'P2003' && error?.meta?.field_name?.includes('created_by_user_id')) {
            return res.status(401).json({ error: 'Session expired — please log in again.' });
        }
        console.error('Book appointment error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Get today's capacity for all clinics
export const getClinicCapacity = async (req: Request, res: Response) => {
    try {
        const now = new Date();
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);

        const clinics = await prisma.clinic.findMany({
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
    } catch (error) {
        console.error('Get clinic capacity error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Get appointment ticket details
export const getAppointmentTicket = async (req: Request, res: Response) => {
    try {
        const appointmentId = parseInt(req.params.id as string);

        if (isNaN(appointmentId)) {
            return res.status(400).json({ error: 'Invalid appointment ID' });
        }

        const appointment = await prisma.appointment.findUnique({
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
    } catch (error) {
        console.error('Get appointment ticket error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
