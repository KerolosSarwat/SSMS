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
exports.getExternalPartyReport = exports.getDoctorSalaryReport = exports.getDoctorRevenueReport = exports.getDetailedReport = exports.getSummaryReport = exports.getAllReceptionists = exports.getReceptionistReport = exports.cancelAppointment = exports.getAllReservations = void 0;
const prisma_1 = require("../lib/prisma");
// Get all reservations with filters
const getAllReservations = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { startDate, endDate, status, clinicId, doctorId, receptionistId, search, page: pageParam, limit: limitParam, } = req.query;
        // Pagination defaults
        const page = Math.max(1, parseInt(pageParam) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(limitParam) || 20));
        const skip = (page - 1) * limit;
        const where = {};
        // Date range filter
        if (startDate || endDate) {
            where.startTime = {};
            if (startDate) {
                where.startTime.gte = new Date(startDate);
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                where.startTime.lte = end;
            }
        }
        // Status filter
        if (status) {
            where.status = status;
        }
        // Clinic filter
        if (clinicId) {
            where.clinicId = parseInt(clinicId);
        }
        // Doctor filter
        if (doctorId) {
            where.doctorId = parseInt(doctorId);
        }
        // Receptionist filter
        if (receptionistId) {
            where.createdByUserId = parseInt(receptionistId);
        }
        // Search by patient name, reservation number, or mRN
        if (search) {
            const trimmedSearch = search.trim();
            const terms = trimmedSearch.split(/\s+/).filter(Boolean);
            where.OR = [
                {
                    reservationNumber: {
                        contains: trimmedSearch,
                        mode: 'insensitive',
                    },
                },
                {
                    patient: {
                        AND: terms.map((term) => ({
                            OR: [
                                {
                                    firstName: {
                                        contains: term,
                                        mode: 'insensitive',
                                    },
                                },
                                {
                                    lastName: {
                                        contains: term,
                                        mode: 'insensitive',
                                    },
                                },
                                {
                                    mRN: {
                                        contains: term,
                                        mode: 'insensitive',
                                    },
                                },
                            ],
                        })),
                    },
                },
            ];
        }
        // Run paginated query and stats queries in parallel for performance
        const [appointments, totalCount, confirmedCount, cancelledCount, completedCount] = yield Promise.all([
            // Paginated appointments
            prisma_1.prisma.appointment.findMany({
                where,
                include: {
                    patient: {
                        include: {
                            externalParty: true,
                        },
                    },
                    doctor: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    clinic: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    services: {
                        include: {
                            service: {
                                select: {
                                    id: true,
                                    name: true,
                                    price: true,
                                },
                            },
                        },
                    },
                    invoice: {
                        select: {
                            id: true,
                            amount: true,
                            paidAmount: true,
                            status: true,
                            paymentMethod: true,
                        },
                    },
                    createdBy: {
                        select: {
                            id: true,
                            username: true,
                            role: true,
                        },
                    },
                    cancelledBy: {
                        select: {
                            id: true,
                            username: true,
                            role: true,
                        },
                    },
                },
                orderBy: {
                    startTime: 'desc',
                },
                skip,
                take: limit,
            }),
            // Total count for this filter set
            prisma_1.prisma.appointment.count({ where }),
            // Status counts (run on full filtered set, not paginated)
            prisma_1.prisma.appointment.count({ where: Object.assign(Object.assign({}, where), { status: 'CONFIRMED' }) }),
            prisma_1.prisma.appointment.count({ where: Object.assign(Object.assign({}, where), { status: 'CANCELLED' }) }),
            prisma_1.prisma.appointment.count({ where: Object.assign(Object.assign({}, where), { status: 'COMPLETED' }) }),
        ]);
        // Calculate totalAmount from the current page's non-cancelled appointments
        // For the stats card we use the counts from the full dataset
        const totalAmount = appointments.reduce((sum, apt) => {
            if (apt.status !== 'CANCELLED') {
                return sum + apt.services.reduce((sSum, as_) => sSum + Number(as_.price), 0);
            }
            return sum;
        }, 0);
        const totalPages = Math.ceil(totalCount / limit);
        const stats = {
            total: totalCount,
            confirmed: confirmedCount,
            cancelled: cancelledCount,
            completed: completedCount,
            totalAmount,
        };
        return res.status(200).json({
            appointments,
            stats,
            pagination: {
                page,
                limit,
                totalCount,
                totalPages,
            },
        });
    }
    catch (error) {
        console.error('Get all reservations error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAllReservations = getAllReservations;
// Cancel appointment
const cancelAppointment = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const appointmentId = parseInt(req.params.id);
        if (isNaN(appointmentId)) {
            return res.status(400).json({ error: 'Invalid appointment ID' });
        }
        const appointment = yield prisma_1.prisma.appointment.findUnique({
            where: { id: appointmentId },
        });
        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        if (appointment.status === 'CANCELLED') {
            return res.status(400).json({ error: 'Appointment is already cancelled' });
        }
        const updatedAppointment = yield prisma_1.prisma.appointment.update({
            where: { id: appointmentId },
            data: {
                status: 'CANCELLED',
                cancelledByUserId: (_a = req.user) === null || _a === void 0 ? void 0 : _a.id,
            },
            include: {
                patient: true,
                doctor: true,
                clinic: true,
                services: {
                    include: {
                        service: true,
                    },
                },
                createdBy: {
                    select: {
                        id: true,
                        username: true,
                    }
                },
                cancelledBy: {
                    select: {
                        id: true,
                        username: true,
                    }
                },
            },
        });
        return res.status(200).json(updatedAppointment);
    }
    catch (error) {
        console.error('Cancel appointment error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.cancelAppointment = cancelAppointment;
// Get receptionist financial report
const getReceptionistReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const receptionistId = parseInt(req.params.id);
        const { startDate, endDate } = req.query;
        if (isNaN(receptionistId)) {
            return res.status(400).json({ error: 'Invalid receptionist ID' });
        }
        // Verify user exists and is a receptionist
        const receptionist = yield prisma_1.prisma.user.findUnique({
            where: { id: receptionistId },
        });
        if (!receptionist) {
            return res.status(404).json({ error: 'Receptionist not found' });
        }
        const where = {
            createdByUserId: receptionistId,
        };
        // Date range filter
        if (startDate || endDate) {
            where.startTime = {};
            if (startDate) {
                where.startTime.gte = new Date(startDate);
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                where.startTime.lte = end;
            }
        }
        const appointments = yield prisma_1.prisma.appointment.findMany({
            where,
            include: {
                patient: {
                    select: {
                        firstName: true,
                        lastName: true,
                        mRN: true,
                    },
                },
                doctor: {
                    select: {
                        name: true,
                    },
                },
                clinic: {
                    select: {
                        name: true,
                    },
                },
                services: {
                    include: {
                        service: {
                            select: {
                                name: true,
                                price: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                startTime: 'desc',
            },
        });
        // Get PaymentReceipts collected by this receptionist in the date range
        const receiptsWhere = {
            collectedByUserId: receptionistId,
        };
        if (startDate || endDate) {
            receiptsWhere.createdAt = {};
            if (startDate) {
                receiptsWhere.createdAt.gte = new Date(startDate);
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                receiptsWhere.createdAt.lte = end;
            }
        }
        const receipts = yield prisma_1.prisma.paymentReceipt.findMany({
            where: receiptsWhere,
            include: {
                invoice: {
                    include: {
                        appointment: {
                            include: {
                                patient: {
                                    select: {
                                        firstName: true,
                                        lastName: true,
                                        mRN: true,
                                    },
                                },
                                doctor: {
                                    select: {
                                        name: true,
                                    },
                                },
                                clinic: {
                                    select: {
                                        name: true,
                                    },
                                },
                                services: {
                                    include: {
                                        service: {
                                            select: {
                                                name: true,
                                                price: true,
                                            },
                                        },
                                    },
                                },
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        // ----------------------------------------------------- //
        // Total revenue = sum of receipts for CONFIRMED appointments only.
        // Cancelled appointments are shown in the table but excluded from the total.
        // ----------------------------------------------------- //
        const totalRevenue = receipts.reduce((sum, r) => {
            var _a, _b;
            const aptStatus = (_b = (_a = r.invoice) === null || _a === void 0 ? void 0 : _a.appointment) === null || _b === void 0 ? void 0 : _b.status;
            if (aptStatus === 'CANCELLED')
                return sum;
            return sum + Number(r.amount);
        }, 0);
        // Booking stats from all appointments booked by this receptionist
        const totalBookings = appointments.length;
        const confirmedBookings = appointments.filter((a) => a.status === 'CONFIRMED').length;
        const cancelledBookings = appointments.filter((a) => a.status === 'CANCELLED').length;
        const completedBookings = appointments.filter((a) => a.status === 'COMPLETED').length;
        // Build the set of appointment IDs already covered by a receipt
        const receiptAppointmentIds = new Set(receipts.map((r) => { var _a, _b; return (_b = (_a = r.invoice) === null || _a === void 0 ? void 0 : _a.appointment) === null || _b === void 0 ? void 0 : _b.id; }));
        // Map receipts to unified records (these cover paid/confirmed appointments)
        const receiptRecords = receipts.map((r) => {
            const apt = r.invoice.appointment;
            return {
                id: apt.id,
                isReceipt: true,
                receiptId: r.id,
                reservationNumber: apt.reservationNumber,
                startTime: apt.startTime,
                transactionTime: r.createdAt,
                status: apt.status,
                patient: apt.patient,
                doctor: apt.doctor,
                clinic: apt.clinic,
                services: apt.services,
                paidAmount: Number(r.amount),
            };
        });
        // Add cancelled appointments that have no receipt so they still appear in the table
        const cancelledWithoutReceipt = appointments
            .filter((a) => a.status === 'CANCELLED' && !receiptAppointmentIds.has(a.id))
            .map((a) => ({
            id: a.id,
            isReceipt: false,
            receiptId: null,
            reservationNumber: a.reservationNumber,
            startTime: a.startTime,
            transactionTime: null,
            status: a.status,
            patient: a.patient,
            doctor: a.doctor,
            clinic: a.clinic,
            services: a.services,
            paidAmount: 0,
        }));
        // Merge and sort by startTime descending
        const combinedRecords = [...receiptRecords, ...cancelledWithoutReceipt]
            .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
        return res.status(200).json({
            receptionist: {
                id: receptionist.id,
                username: receptionist.username,
                role: receptionist.role,
            },
            summary: {
                totalBookings,
                confirmedBookings,
                cancelledBookings,
                completedBookings,
                totalRevenue,
            },
            records: combinedRecords, // Replaces 'appointments'
        });
    }
    catch (error) {
        console.error('Get receptionist report error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getReceptionistReport = getReceptionistReport;
// Get all receptionists (for dropdown selection)
const getAllReceptionists = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const receptionists = yield prisma_1.prisma.user.findMany({
            where: {
                role: 'RECEPTIONIST',
            },
            select: {
                id: true,
                username: true,
                createdAt: true,
            },
            orderBy: {
                username: 'asc',
            },
        });
        return res.status(200).json(receptionists);
    }
    catch (error) {
        console.error('Get receptionists error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAllReceptionists = getAllReceptionists;
// Summary Report — aggregates clinic-level metrics across all clinics for a date range
const getSummaryReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { startDate, endDate } = req.query;
        const where = {
            status: { not: 'CANCELLED' },
        };
        if (startDate || endDate) {
            where.startTime = {};
            if (startDate) {
                where.startTime.gte = new Date(startDate);
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                where.startTime.lte = end;
            }
        }
        // Get all clinics
        const clinics = yield prisma_1.prisma.clinic.findMany({
            orderBy: { name: 'asc' },
        });
        // Get appointments with invoice data grouped by clinic
        const clinicSummaries = yield Promise.all(clinics.map((clinic) => __awaiter(void 0, void 0, void 0, function* () {
            const appointments = yield prisma_1.prisma.appointment.findMany({
                where: Object.assign(Object.assign({}, where), { clinicId: clinic.id }),
                include: {
                    services: true,
                    invoice: {
                        select: {
                            paidAmount: true,
                        },
                    },
                },
            });
            const patientIds = new Set(appointments.map((a) => a.patientId));
            const patientCount = patientIds.size;
            const totalBilled = appointments.reduce((sum, apt) => sum + apt.services.reduce((s, svc) => s + Number(svc.price), 0), 0);
            const totalPaid = appointments.reduce((sum, apt) => sum + (apt.invoice ? Number(apt.invoice.paidAmount) : 0), 0);
            return {
                clinicId: clinic.id,
                clinicName: clinic.name,
                patientCount,
                totalBilled: Math.round(totalBilled * 100) / 100,
                totalPaid: Math.round(totalPaid * 100) / 100,
                outstandingBalance: Math.round((totalBilled - totalPaid) * 100) / 100,
            };
        })));
        // Filter out clinics with zero activity
        const activeClinics = clinicSummaries.filter((c) => c.patientCount > 0 || c.totalBilled > 0);
        const grandTotals = activeClinics.reduce((acc, c) => ({
            patientCount: acc.patientCount + c.patientCount,
            totalBilled: Math.round((acc.totalBilled + c.totalBilled) * 100) / 100,
            totalPaid: Math.round((acc.totalPaid + c.totalPaid) * 100) / 100,
            outstandingBalance: Math.round((acc.outstandingBalance + c.outstandingBalance) * 100) / 100,
        }), { patientCount: 0, totalBilled: 0, totalPaid: 0, outstandingBalance: 0 });
        return res.status(200).json({
            clinics: activeClinics,
            grandTotals,
        });
    }
    catch (error) {
        console.error('Get summary report error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getSummaryReport = getSummaryReport;
// Detailed Report — patient-level transactional data for a specific clinic
const getDetailedReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { clinicId, startDate, endDate } = req.query;
        if (!clinicId) {
            return res.status(400).json({ error: 'clinicId is required' });
        }
        const clinicIdNum = parseInt(clinicId);
        if (isNaN(clinicIdNum)) {
            return res.status(400).json({ error: 'Invalid clinicId' });
        }
        const clinic = yield prisma_1.prisma.clinic.findUnique({
            where: { id: clinicIdNum },
        });
        if (!clinic) {
            return res.status(404).json({ error: 'Clinic not found' });
        }
        const where = {
            clinicId: clinicIdNum,
        };
        if (startDate || endDate) {
            where.startTime = {};
            if (startDate) {
                where.startTime.gte = new Date(startDate);
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                where.startTime.lte = end;
            }
        }
        const appointments = yield prisma_1.prisma.appointment.findMany({
            where,
            include: {
                patient: {
                    include: {
                        externalParty: true,
                    },
                },
                doctor: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                clinic: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                services: {
                    include: {
                        service: {
                            select: {
                                id: true,
                                name: true,
                                price: true,
                            },
                        },
                    },
                },
                invoice: {
                    select: {
                        id: true,
                        amount: true,
                        paidAmount: true,
                        status: true,
                        paymentMethod: true,
                    },
                },
                createdBy: {
                    select: {
                        id: true,
                        username: true,
                        role: true,
                    },
                },
            },
            orderBy: {
                startTime: 'desc',
            },
        });
        // Calculate totals for non-cancelled appointments
        const nonCancelled = appointments.filter((a) => a.status !== 'CANCELLED');
        const totalBilled = nonCancelled.reduce((sum, apt) => sum + apt.services.reduce((s, svc) => s + Number(svc.price), 0), 0);
        const totalPaid = nonCancelled.reduce((sum, apt) => sum + (apt.invoice ? Number(apt.invoice.paidAmount) : 0), 0);
        const patientIds = new Set(nonCancelled.map((a) => a.patientId));
        const totals = {
            totalBilled: Math.round(totalBilled * 100) / 100,
            totalPaid: Math.round(totalPaid * 100) / 100,
            outstanding: Math.round((totalBilled - totalPaid) * 100) / 100,
            patientCount: patientIds.size,
            totalAppointments: appointments.length,
            cancelledCount: appointments.length - nonCancelled.length,
        };
        return res.status(200).json({
            clinic: { id: clinic.id, name: clinic.name },
            appointments,
            totals,
        });
    }
    catch (error) {
        console.error('Get detailed report error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getDetailedReport = getDetailedReport;
// Doctor Revenue Report
const getDoctorRevenueReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { doctorId, startDate, endDate } = req.query;
        if (!doctorId) {
            return res.status(400).json({ error: 'doctorId is required' });
        }
        const where = {
            doctorId: parseInt(doctorId),
            status: { not: 'CANCELLED' } // Standard: only count valid bookings
        };
        if (startDate || endDate) {
            where.startTime = {};
            if (startDate) {
                where.startTime.gte = new Date(startDate);
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                where.startTime.lte = end;
            }
        }
        // 1. Fetch appointments for this doctor with their services and invoices
        const appointments = yield prisma_1.prisma.appointment.findMany({
            where,
            include: {
                clinic: true,
                services: {
                    include: {
                        service: true
                    }
                },
                invoice: true,
            },
            orderBy: {
                startTime: 'asc'
            }
        });
        // 2. Fetch Doctor's personalized Revenue Settings
        const revenueSettings = yield prisma_1.prisma.doctorServiceSettings.findMany({
            where: { doctorId: parseInt(doctorId) }
        });
        // Map settings for quick lookup: { serviceId: { type, amount } }
        const settingsMap = new Map(revenueSettings.map(s => [s.serviceId, { type: s.revenueType, amount: Number(s.amount) }]));
        // 3. Group and process by Date
        const dailyDataMap = {};
        appointments.forEach(apt => {
            // Truncate to YYYY-MM-DD
            const dateStr = apt.startTime.toISOString().split('T')[0];
            if (!dailyDataMap[dateStr]) {
                dailyDataMap[dateStr] = {
                    date: dateStr,
                    bookedTickets: 0,
                    totalRevenue: 0,
                    doctorAmount: 0
                };
            }
            // Only count tickets that are actually paid/handled or just standard booked?
            // "number of booked tickets" usually means just the count of appointments
            dailyDataMap[dateStr].bookedTickets += 1;
            // Calculate revenue and doctor share from services
            let aptRevenue = 0;
            let aptDoctorShare = 0;
            const clinicName = apt.clinic.name.toLowerCase();
            const isEmergencyClinic = clinicName.includes('emergency') || clinicName.includes('طوارئ');
            const isDentalClinic = clinicName.includes('dental') || clinicName.includes('اسنان') || clinicName.includes('أسنان');
            apt.services.forEach(aptService => {
                const price = Number(aptService.price);
                aptRevenue += price;
                // Emergency Clinic rule: Doctor salary is calculated ONLY from medical services
                if (isEmergencyClinic && aptService.service.type === 'SUPPLY') {
                    return; // Skip calculating doctor share for supplies
                }
                const setting = settingsMap.get(aptService.serviceId);
                if (setting) {
                    if (setting.type === 'FIXED') {
                        aptDoctorShare += setting.amount;
                    }
                    else if (setting.type === 'PERCENTAGE') {
                        aptDoctorShare += (price * setting.amount) / 100;
                    }
                }
            });
            // Dental Clinic rule: Calculate doctor salary proportionally from the PAID amount
            if (isDentalClinic && apt.invoice && Number(apt.invoice.amount) > 0) {
                const invoiceAmount = Number(apt.invoice.amount);
                const paidAmount = Number(apt.invoice.paidAmount);
                // Salary accumulates based on payments
                const ratio = paidAmount / invoiceAmount;
                aptDoctorShare = aptDoctorShare * ratio;
            }
            dailyDataMap[dateStr].totalRevenue += aptRevenue;
            dailyDataMap[dateStr].doctorAmount += aptDoctorShare;
        });
        const dailyData = Object.values(dailyDataMap).sort((a, b) => a.date.localeCompare(b.date));
        // 4. Calculate Grand Totals
        const grandTotals = dailyData.reduce((acc, curr) => ({
            bookedTickets: acc.bookedTickets + curr.bookedTickets,
            totalRevenue: acc.totalRevenue + curr.totalRevenue,
            doctorAmount: acc.doctorAmount + curr.doctorAmount,
        }), { bookedTickets: 0, totalRevenue: 0, doctorAmount: 0 });
        // 5. Fetch doctor details for the report header
        const doctorInfo = yield prisma_1.prisma.doctor.findUnique({
            where: { id: parseInt(doctorId) },
            select: { name: true, specialization: true, clinic: { select: { name: true } } }
        });
        res.json({
            doctor: doctorInfo,
            dailyData,
            grandTotals
        });
    }
    catch (error) {
        console.error('Error generating doctor revenue report:', error);
        res.status(500).json({ error: 'Failed to generate doctor revenue report' });
    }
});
exports.getDoctorRevenueReport = getDoctorRevenueReport;
// Doctor Salary Detailed Report — service-level rows per appointment for a doctor
const getDoctorSalaryReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { doctorId, startDate, endDate } = req.query;
        if (!doctorId) {
            return res.status(400).json({ error: 'doctorId is required' });
        }
        const doctorIdNum = parseInt(doctorId);
        if (isNaN(doctorIdNum)) {
            return res.status(400).json({ error: 'Invalid doctorId' });
        }
        const where = {
            doctorId: doctorIdNum,
            status: { not: 'CANCELLED' },
        };
        if (startDate || endDate) {
            where.startTime = {};
            if (startDate) {
                where.startTime.gte = new Date(startDate);
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                where.startTime.lte = end;
            }
        }
        // 1. Fetch appointments with services and invoice (dental ratio needs it)
        const appointments = yield prisma_1.prisma.appointment.findMany({
            where,
            include: {
                clinic: true,
                invoice: true,
                services: {
                    include: {
                        service: true,
                    },
                },
            },
            orderBy: {
                startTime: 'asc',
            },
        });
        // 2. Fetch doctor's revenue settings
        const revenueSettings = yield prisma_1.prisma.doctorServiceSettings.findMany({
            where: { doctorId: doctorIdNum },
        });
        const settingsMap = new Map(revenueSettings.map(s => [s.serviceId, { type: s.revenueType, amount: Number(s.amount) }]));
        // 3. Fetch doctor info
        const doctorInfo = yield prisma_1.prisma.doctor.findUnique({
            where: { id: doctorIdNum },
            select: { name: true, specialization: true, clinic: { select: { name: true } } },
        });
        // 4. Build rows grouped by (date, serviceName) — same service on same day is accumulated
        //    SUPPLIES are excluded from the doctor salary report entirely.
        const grouped = new Map();
        appointments.forEach(apt => {
            const dateStr = apt.startTime.toISOString().split('T')[0];
            const clinicName = apt.clinic.name.toLowerCase();
            const isEmergencyClinic = clinicName.includes('emergency') || clinicName.includes('طوارئ');
            const isDentalClinic = clinicName.includes('dental') || clinicName.includes('اسنان') || clinicName.includes('أسنان');
            // Dental: doctor share is proportional to how much of the invoice was paid
            const dentalRatio = isDentalClinic && apt.invoice && Number(apt.invoice.amount) > 0
                ? Number(apt.invoice.paidAmount) / Number(apt.invoice.amount)
                : 1;
            apt.services.forEach(aptService => {
                // Skip supply items — they are never included in the salary report
                if (aptService.service.type === 'SUPPLY') {
                    return;
                }
                const price = Number(aptService.price);
                const serviceId = aptService.serviceId;
                const serviceName = aptService.service.name;
                let dueAmount = 0;
                const setting = settingsMap.get(serviceId);
                if (setting) {
                    if (setting.type === 'FIXED') {
                        dueAmount = setting.amount;
                    }
                    else if (setting.type === 'PERCENTAGE') {
                        dueAmount = (price * setting.amount) / 100;
                    }
                    if (isDentalClinic) {
                        dueAmount = dueAmount * dentalRatio;
                    }
                }
                // Accumulate into grouped map — same service on the same day merges into one row
                const key = `${dateStr}::${serviceName}`;
                const existing = grouped.get(key);
                if (existing) {
                    existing.totalAmount = Math.round((existing.totalAmount + price) * 100) / 100;
                    existing.dueAmount = Math.round((existing.dueAmount + dueAmount) * 100) / 100;
                    existing.count += 1;
                }
                else {
                    grouped.set(key, {
                        date: dateStr,
                        serviceName,
                        totalAmount: Math.round(price * 100) / 100,
                        dueAmount: Math.round(dueAmount * 100) / 100,
                        count: 1,
                    });
                }
            });
        });
        // Sort rows by date, then service name within each date
        const rows = Array.from(grouped.values()).sort((a, b) => {
            const d = a.date.localeCompare(b.date);
            return d !== 0 ? d : a.serviceName.localeCompare(b.serviceName);
        });
        // 5. Grand totals
        const grandTotals = rows.reduce((acc, row) => ({
            totalAmount: Math.round((acc.totalAmount + row.totalAmount) * 100) / 100,
            dueAmount: Math.round((acc.dueAmount + row.dueAmount) * 100) / 100,
        }), { totalAmount: 0, dueAmount: 0 });
        return res.json({
            doctor: doctorInfo,
            rows,
            grandTotals,
        });
    }
    catch (error) {
        console.error('Error generating doctor salary report:', error);
        return res.status(500).json({ error: 'Failed to generate doctor salary report' });
    }
});
exports.getDoctorSalaryReport = getDoctorSalaryReport;
// External Party Settlement Report
const getExternalPartyReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { externalPartyId, startDate, endDate } = req.query;
        if (!externalPartyId) {
            return res.status(400).json({ error: 'externalPartyId is required' });
        }
        const partyId = parseInt(externalPartyId);
        if (isNaN(partyId)) {
            return res.status(400).json({ error: 'Invalid externalPartyId' });
        }
        // Verify the party exists
        const party = yield prisma_1.prisma.externalParty.findUnique({
            where: { id: partyId },
        });
        if (!party) {
            return res.status(404).json({ error: 'External party not found' });
        }
        // Build appointment filter — only non-cancelled, for patients of this party
        const where = {
            status: { not: 'CANCELLED' },
            patient: {
                externalPartyId: partyId,
            },
        };
        if (startDate || endDate) {
            where.startTime = {};
            if (startDate) {
                where.startTime.gte = new Date(startDate);
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                where.startTime.lte = end;
            }
        }
        const appointments = yield prisma_1.prisma.appointment.findMany({
            where,
            include: {
                patient: {
                    select: {
                        firstName: true,
                        lastName: true,
                        mRN: true,
                    },
                },
                doctor: {
                    select: { name: true },
                },
                clinic: {
                    select: { name: true },
                },
                services: {
                    include: {
                        service: {
                            select: { name: true, price: true },
                        },
                    },
                },
                invoice: {
                    select: {
                        amount: true,
                        paidAmount: true,
                        status: true,
                    },
                },
            },
            orderBy: { startTime: 'desc' },
        });
        // Build per-row data
        const records = appointments.map((apt) => {
            var _a, _b;
            const totalAmount = apt.services.reduce((s, svc) => s + Number(svc.price), 0);
            const paidAmount = apt.invoice ? Number(apt.invoice.paidAmount) : 0;
            const remainingAmount = Math.max(0, totalAmount - paidAmount);
            return {
                id: apt.id,
                reservationNumber: apt.reservationNumber,
                startTime: apt.startTime,
                status: apt.status,
                patient: apt.patient,
                doctor: apt.doctor,
                clinic: apt.clinic,
                totalAmount: Math.round(totalAmount * 100) / 100,
                paidAmount: Math.round(paidAmount * 100) / 100,
                remainingAmount: Math.round(remainingAmount * 100) / 100,
                invoiceStatus: (_b = (_a = apt.invoice) === null || _a === void 0 ? void 0 : _a.status) !== null && _b !== void 0 ? _b : null,
            };
        });
        const grandTotalRemaining = Math.round(records.reduce((s, r) => s + r.remainingAmount, 0) * 100) / 100;
        const grandTotalBilled = Math.round(records.reduce((s, r) => s + r.totalAmount, 0) * 100) / 100;
        const grandTotalPaid = Math.round(records.reduce((s, r) => s + r.paidAmount, 0) * 100) / 100;
        return res.status(200).json({
            party: {
                id: party.id,
                name: party.name,
                discountRate: Number(party.discountRate),
            },
            records,
            grandTotals: {
                totalAmount: grandTotalBilled,
                paidAmount: grandTotalPaid,
                remainingAmount: grandTotalRemaining,
            },
        });
    }
    catch (error) {
        console.error('Get external party report error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getExternalPartyReport = getExternalPartyReport;
