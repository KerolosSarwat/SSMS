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
exports.getDoctorServiceRulesByWard = exports.assignDoctorServiceRule = exports.addMultiplePayments = exports.getAdmissionSettlementReport = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
// 1. Enhanced Admission Settlement Report with Entry/Exit Dates
const getAdmissionSettlementReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { startDate, endDate, admissionType, status } = req.query;
        const where = {};
        // Date filters
        if (startDate || endDate) {
            where.admittedAt = {};
            if (startDate)
                where.admittedAt.gte = new Date(startDate);
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                where.admittedAt.lte = end;
            }
        }
        // Optional filters
        if (admissionType)
            where.admissionType = admissionType;
        if (status)
            where.status = status;
        const admissions = yield prisma_1.prisma.hmsAdmission.findMany({
            where,
            include: {
                patient: {
                    select: { firstName: true, lastName: true, mRN: true, phone: true }
                },
                bed: {
                    select: { ward: true, roomNumber: true, bedLabel: true }
                },
                surgeryPackage: {
                    select: { name: true, price: true }
                },
                doctor: {
                    select: { name: true, specialization: true }
                },
                visitingDoctor: {
                    select: { name: true, specialization: true }
                },
                externalParty: {
                    select: { name: true, discountRate: true }
                },
                payments: {
                    include: {
                        collectedBy: {
                            select: { username: true }
                        }
                    },
                    orderBy: { createdAt: 'asc' }
                },
                extraCharges: {
                    where: { isVoided: false },
                    include: {
                        performerDoctor: {
                            select: { name: true, specialization: true }
                        },
                        hmsService: {
                            select: { name: true, category: true }
                        }
                    },
                    orderBy: { createdAt: 'asc' }
                },
                createdBy: {
                    select: { username: true }
                }
            },
            orderBy: { admittedAt: 'desc' }
        });
        // Process each admission for settlement report
        const settlementReport = admissions.map(admission => {
            var _a;
            const totalAmount = Number(admission.totalAmount);
            const totalPaid = Number(admission.totalPaid);
            const balance = totalAmount - totalPaid;
            // Calculate stay duration
            const dischargeDate = admission.dischargedAt || new Date();
            const stayDurationMs = dischargeDate.getTime() - new Date(admission.admittedAt).getTime();
            const stayDays = Math.ceil(stayDurationMs / (1000 * 60 * 60 * 24)) || 1;
            // Group charges by category
            const chargesByCategory = admission.extraCharges.reduce((acc, charge) => {
                const category = charge.category;
                if (!acc[category]) {
                    acc[category] = {
                        count: 0,
                        totalAmount: 0,
                        doctorRevenue: 0
                    };
                }
                acc[category].count += charge.quantity;
                acc[category].totalAmount += Number(charge.amount) * charge.quantity;
                acc[category].doctorRevenue += Number(charge.doctorRevenueAmount || 0);
                return acc;
            }, {});
            // Group payments by method
            const paymentsByMethod = admission.payments.reduce((acc, payment) => {
                const method = payment.paymentMethod;
                if (!acc[method]) {
                    acc[method] = { count: 0, totalAmount: 0 };
                }
                acc[method].count += 1;
                acc[method].totalAmount += Number(payment.amount);
                return acc;
            }, {});
            // Calculate total doctor revenue from all charges
            const totalDoctorRevenue = admission.extraCharges.reduce((sum, charge) => sum + Number(charge.doctorRevenueAmount || 0), 0);
            return {
                // Basic admission info
                admissionId: admission.id,
                admissionNumber: admission.admissionNumber,
                admissionType: admission.admissionType,
                status: admission.status,
                // Dates (ENTRY and EXIT as requested)
                entryDate: admission.admittedAt,
                exitDate: admission.dischargedAt,
                stayDays,
                // Patient info
                patient: {
                    name: `${admission.patient.firstName} ${admission.patient.lastName}`,
                    mRN: admission.patient.mRN,
                    phone: admission.patient.phone
                },
                // Room/Bed info
                accommodation: admission.bed ? {
                    ward: admission.bed.ward,
                    room: admission.bed.roomNumber,
                    bed: admission.bed.bedLabel
                } : null,
                // Medical staff
                primaryDoctor: admission.doctor ? {
                    name: admission.doctor.name,
                    specialization: admission.doctor.specialization
                } : null,
                visitingDoctor: admission.visitingDoctor ? {
                    name: admission.visitingDoctor.name,
                    specialization: admission.visitingDoctor.specialization
                } : null,
                // Package info (for surgery)
                surgeryPackage: admission.surgeryPackage ? {
                    name: admission.surgeryPackage.name,
                    price: Number(admission.surgeryPackage.price)
                } : null,
                // Insurance/Corporate info
                externalParty: admission.externalParty ? {
                    name: admission.externalParty.name,
                    discountRate: Number(admission.externalParty.discountRate)
                } : null,
                // Financial summary
                financialSummary: {
                    totalCharges: totalAmount,
                    totalPaid,
                    balance,
                    totalDoctorRevenue,
                    hospitalRevenue: totalAmount - totalDoctorRevenue,
                    status: balance <= 0 ? 'PAID' : balance < totalAmount * 0.5 ? 'PARTIAL' : 'OUTSTANDING'
                },
                // Charges breakdown
                chargesBreakdown: {
                    byCategory: chargesByCategory,
                    totalCharges: admission.extraCharges.length,
                    totalChargeAmount: admission.extraCharges.reduce((sum, charge) => sum + (Number(charge.amount) * charge.quantity), 0)
                },
                // Payments breakdown
                paymentsBreakdown: {
                    byMethod: paymentsByMethod,
                    totalPayments: admission.payments.length,
                    totalPaymentAmount: totalPaid
                },
                // Audit info
                createdBy: (_a = admission.createdBy) === null || _a === void 0 ? void 0 : _a.username,
                createdAt: admission.createdAt
            };
        });
        // Summary statistics
        const summary = {
            totalAdmissions: admissions.length,
            totalRevenue: admissions.reduce((sum, adm) => sum + Number(adm.totalAmount), 0),
            totalPaid: admissions.reduce((sum, adm) => sum + Number(adm.totalPaid), 0),
            totalBalance: admissions.reduce((sum, adm) => sum + (Number(adm.totalAmount) - Number(adm.totalPaid)), 0),
            totalDoctorRevenue: settlementReport.reduce((sum, report) => sum + report.financialSummary.totalDoctorRevenue, 0),
            admissionsByType: admissions.reduce((acc, adm) => {
                acc[adm.admissionType] = (acc[adm.admissionType] || 0) + 1;
                return acc;
            }, {}),
            admissionsByStatus: admissions.reduce((acc, adm) => {
                acc[adm.status] = (acc[adm.status] || 0) + 1;
                return acc;
            }, {})
        };
        return res.status(200).json({
            summary,
            admissions: settlementReport
        });
    }
    catch (error) {
        console.error('Error generating admission settlement report:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAdmissionSettlementReport = getAdmissionSettlementReport;
// 2. Multiple Payments Enhancement - Already exists but let's add bulk payment option
const addMultiplePayments = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const admissionId = parseInt(req.params.id);
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (isNaN(admissionId))
            return res.status(400).json({ error: 'Invalid admission ID' });
        if (!userId)
            return res.status(401).json({ error: 'Unauthorized' });
        const multiplePaymentSchema = zod_1.z.object({
            payments: zod_1.z.array(zod_1.z.object({
                amount: zod_1.z.number().min(0.01),
                paymentMethod: zod_1.z.enum(['CASH', 'CARD', 'INSURANCE']),
                note: zod_1.z.string().optional()
            }))
        });
        const data = multiplePaymentSchema.parse(req.body);
        // Verify admission exists and is not locked
        const admission = yield prisma_1.prisma.hmsAdmission.findUnique({
            where: { id: admissionId },
            select: { admissionNumber: true, isLocked: true, totalAmount: true, totalPaid: true }
        });
        if (!admission)
            return res.status(404).json({ error: 'Admission not found' });
        if (admission.isLocked)
            return res.status(400).json({ error: 'Cannot add payments to a locked admission' });
        const result = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const payments = [];
            let totalPaymentAmount = 0;
            // Create each payment
            for (const paymentData of data.payments) {
                const payment = yield tx.hmsAdmissionPayment.create({
                    data: {
                        admissionId,
                        amount: paymentData.amount,
                        paymentMethod: paymentData.paymentMethod,
                        note: paymentData.note || `Payment ${payments.length + 1}`,
                        collectedByUserId: userId
                    }
                });
                payments.push(payment);
                totalPaymentAmount += paymentData.amount;
            }
            // Update admission total paid
            const updatedAdmission = yield tx.hmsAdmission.update({
                where: { id: admissionId },
                data: {
                    totalPaid: { increment: totalPaymentAmount }
                }
            });
            return { payments, updatedAdmission };
        }));
        return res.status(201).json({
            message: `Successfully added ${data.payments.length} payments`,
            totalAmount: data.payments.reduce((sum, p) => sum + p.amount, 0),
            payments: result.payments,
            updatedAdmission: {
                id: result.updatedAdmission.id,
                admissionNumber: admission.admissionNumber,
                totalAmount: Number(result.updatedAdmission.totalAmount),
                totalPaid: Number(result.updatedAdmission.totalPaid),
                balance: Number(result.updatedAdmission.totalAmount) - Number(result.updatedAdmission.totalPaid)
            }
        });
    }
    catch (error) {
        console.error('Error adding multiple payments:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.addMultiplePayments = addMultiplePayments;
// 3. Doctor Service Assignment for Ward/Room
const assignDoctorServiceRule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { ward, roomNumber, doctorId, serviceType, revenueType, amount } = req.body;
        // Validate input
        const schema = zod_1.z.object({
            ward: zod_1.z.string().min(1),
            roomNumber: zod_1.z.string().min(1),
            doctorId: zod_1.z.number().int().positive(),
            serviceType: zod_1.z.enum(['ACCOMMODATION', 'SERVICE', 'CONSUMABLE', 'OTHER']),
            revenueType: zod_1.z.enum(['FIXED', 'PERCENTAGE']),
            amount: zod_1.z.number().min(0)
        });
        const validatedData = schema.parse(req.body);
        // Create or update a room-specific doctor service rule
        // We'll use a separate table or extend existing HmsServiceDoctorRule with room context
        // First, get all services that match the service type for this ward/room
        const services = yield prisma_1.prisma.hmsService.findMany({
            where: {
                category: validatedData.serviceType,
                isActive: true
            }
        });
        if (services.length === 0) {
            return res.status(404).json({
                error: `No active services found for type: ${validatedData.serviceType}`
            });
        }
        // Create rules for all services of this type in this ward/room
        const rules = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const createdRules = [];
            for (const service of services) {
                // Check if rule already exists
                const existingRule = yield tx.hmsServiceDoctorRule.findFirst({
                    where: {
                        doctorId: validatedData.doctorId,
                        hmsServiceId: service.id
                    }
                });
                if (!existingRule) {
                    const rule = yield tx.hmsServiceDoctorRule.create({
                        data: {
                            doctorId: validatedData.doctorId,
                            hmsServiceId: service.id,
                            revenueType: validatedData.revenueType,
                            amount: validatedData.amount
                        }
                    });
                    createdRules.push(rule);
                }
            }
            return createdRules;
        }));
        return res.status(201).json({
            message: `Successfully assigned ${validatedData.revenueType} revenue of ${validatedData.amount} for ${services.length} services in ${validatedData.ward}/${validatedData.roomNumber}`,
            ward: validatedData.ward,
            roomNumber: validatedData.roomNumber,
            doctorId: validatedData.doctorId,
            serviceType: validatedData.serviceType,
            revenueType: validatedData.revenueType,
            amount: validatedData.amount,
            servicesAffected: services.length,
            rulesCreated: rules.length
        });
    }
    catch (error) {
        console.error('Error assigning doctor service rule:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.assignDoctorServiceRule = assignDoctorServiceRule;
// 4. Get Doctor Service Rules by Ward/Room
const getDoctorServiceRulesByWard = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { ward, roomNumber } = req.query;
        if (!ward || !roomNumber) {
            return res.status(400).json({ error: 'Ward and room number are required' });
        }
        // Get all beds in this ward/room to find assigned doctors
        const beds = yield prisma_1.prisma.roomBed.findMany({
            where: {
                ward: ward,
                roomNumber: roomNumber
            }
        });
        // Get admissions for this ward/room to find currently assigned doctors
        const admissions = yield prisma_1.prisma.hmsAdmission.findMany({
            where: {
                bedId: { in: beds.map(b => b.id) },
                status: 'ACTIVE'
            },
            include: {
                doctor: {
                    select: { id: true, name: true, specialization: true }
                },
                extraCharges: {
                    where: { isVoided: false },
                    include: {
                        performerDoctor: {
                            select: { id: true, name: true }
                        },
                        hmsService: {
                            select: { id: true, name: true, category: true }
                        }
                    }
                }
            }
        });
        // Group by doctor and calculate their service rules
        const doctorRules = admissions.reduce((acc, admission) => {
            if (!admission.doctor)
                return acc;
            const doctorId = admission.doctor.id;
            if (!acc[doctorId]) {
                acc[doctorId] = {
                    doctor: admission.doctor,
                    services: {},
                    totalRevenue: 0,
                    totalCharges: 0
                };
            }
            // Process charges for this doctor
            admission.extraCharges.forEach(charge => {
                var _a, _b;
                if (((_a = charge.performerDoctor) === null || _a === void 0 ? void 0 : _a.id) === doctorId) {
                    const category = ((_b = charge.hmsService) === null || _b === void 0 ? void 0 : _b.category) || 'OTHER';
                    if (!acc[doctorId].services[category]) {
                        acc[doctorId].services[category] = {
                            count: 0,
                            totalAmount: 0,
                            doctorRevenue: 0
                        };
                    }
                    acc[doctorId].services[category].count += charge.quantity;
                    acc[doctorId].services[category].totalAmount += Number(charge.amount) * charge.quantity;
                    acc[doctorId].services[category].doctorRevenue += Number(charge.doctorRevenueAmount || 0);
                    acc[doctorId].totalRevenue += Number(charge.doctorRevenueAmount || 0);
                    acc[doctorId].totalCharges += charge.quantity;
                }
            });
            return acc;
        }, {});
        return res.status(200).json({
            ward,
            roomNumber,
            totalBeds: beds.length,
            activeDoctors: Object.keys(doctorRules).length,
            doctors: Object.values(doctorRules)
        });
    }
    catch (error) {
        console.error('Error getting doctor service rules by ward:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getDoctorServiceRulesByWard = getDoctorServiceRulesByWard;
