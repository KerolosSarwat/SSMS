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
exports.updateSurgeryTeam = exports.getAdmissions = exports.dischargeAdmission = exports.getAdmissionDetails = exports.getActiveAdmissions = exports.createAdmission = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const surgeryBilling_service_1 = require("../services/surgeryBilling.service");
const audit_service_1 = require("../services/audit.service");
const library_1 = require("@prisma/client/runtime/library");
const createAdmissionSchema = zod_1.z.object({
    // Inline patient info (find or create by phone)
    patientName: zod_1.z.string().min(1),
    patientPhone: zod_1.z.string().min(1),
    admissionTime: zod_1.z.string().optional(), // ISO string, defaults to now
    // Existing fields
    admissionType: zod_1.z.enum(['WARD', 'SURGERY', 'NURSERY']),
    billingMode: zod_1.z.enum(['CASH', 'INSURANCE']),
    externalPartyId: zod_1.z.number().optional().nullable(),
    coverageOverride: zod_1.z.union([zod_1.z.number(), zod_1.z.string()]).transform(v => Number(v)).optional().nullable(),
    bedId: zod_1.z.number().optional().nullable(),
    nightlyRate: zod_1.z.union([zod_1.z.number(), zod_1.z.string()]).transform(v => Number(v)).optional().nullable(),
    surgeryPackageId: zod_1.z.number().optional().nullable(),
    visitingDoctorId: zod_1.z.number().optional().nullable(),
    doctorId: zod_1.z.number().optional().nullable(), // regular doctor for WARD/NURSERY
    anesthesiologistId: zod_1.z.number().optional().nullable(),
    team: zod_1.z.array(zod_1.z.object({
        doctorId: zod_1.z.number(),
        role: zod_1.z.string(),
        percentageShare: zod_1.z.number(), // EGP value when shareType is FIXED
        shareType: zod_1.z.enum(['PERCENT', 'FIXED']).optional().default('PERCENT')
    })).optional().default([]),
    surgeonFeeActual: zod_1.z.union([zod_1.z.number(), zod_1.z.string()]).transform(v => Number(v)).optional().nullable(),
    consumablesAmount: zod_1.z.union([zod_1.z.number(), zod_1.z.string()]).transform(v => Number(v)).optional().default(0),
    motherAdmissionId: zod_1.z.number().optional().nullable(),
    notes: zod_1.z.string().optional().nullable(),
    depositAmount: zod_1.z.union([zod_1.z.number(), zod_1.z.string()]).transform(v => Number(v)).optional().default(0),
    depositMethod: zod_1.z.enum(['CASH', 'CARD', 'INSURANCE']).optional().default('CASH')
});
// Helper to generate admission number
const generateAdmissionNumber = () => __awaiter(void 0, void 0, void 0, function* () {
    const year = new Date().getFullYear();
    const count = yield prisma_1.prisma.hmsAdmission.count({
        where: {
            createdAt: {
                gte: new Date(`${year}-01-01T00:00:00.000Z`)
            }
        }
    });
    return `ADM-${year}-${String(count + 1).padStart(4, '0')}`;
});
const createAdmission = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const data = createAdmissionSchema.parse(req.body);
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId) {
            console.error('Admission creation failed: No user ID in request');
            return res.status(401).json({ error: 'Unauthorized - No user ID found' });
        }
        // Verify user exists in DB (stale token check)
        try {
            const currentUser = yield prisma_1.prisma.user.findUnique({ where: { id: userId } });
            if (!currentUser) {
                console.error(`Admission creation failed: User ID ${userId} from token does not exist in DB.`);
                return res.status(401).json({ error: 'Session expired or user not found. Please logout and login again.' });
            }
            console.log(`Creating admission for user: ${currentUser.username} (ID: ${userId})`);
        }
        catch (dbError) {
            console.error('Database error checking user existence:', dbError);
            return res.status(500).json({ error: 'Database error during user verification' });
        }
        // Find or create patient by phone
        const nameParts = data.patientName.trim().split(/\s+/);
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(' ') || '-';
        let patient = yield prisma_1.prisma.patient.findFirst({
            where: { phone: data.patientPhone }
        });
        if (!patient) {
            // Auto-generate MRN
            const count = yield prisma_1.prisma.patient.count();
            const mRN = `P-${String(count + 1).padStart(5, '0')}`;
            patient = yield prisma_1.prisma.patient.create({
                data: {
                    firstName,
                    lastName,
                    phone: data.patientPhone,
                    mRN
                }
            });
        }
        let initialTotalAmount = 0;
        let basePackagePrice = 0;
        let hospitalFee = 0;
        let surgeonShare = 0;
        let anesthesiaShare = 0;
        let hospitalShareNet = 0;
        // Standardize optional ids (UI might send 0 or "")
        const bedId = data.bedId || null;
        const surgeryPackageId = data.surgeryPackageId || null;
        const visitingDoctorId = data.visitingDoctorId || null;
        const externalPartyId = data.externalPartyId || null;
        const motherAdmissionId = data.motherAdmissionId || null;
        // --- Validations ---
        if (bedId) {
            const bed = yield prisma_1.prisma.roomBed.findUnique({ where: { id: bedId } });
            if (!bed)
                return res.status(400).json({ error: `Bed ID ${bedId} not found` });
            if (bed.status !== 'AVAILABLE')
                return res.status(400).json({ error: `Bed ${bed.roomNumber}-${bed.bedLabel} is not available (${bed.status})` });
        }
        if (visitingDoctorId) {
            const vd = yield prisma_1.prisma.visitingDoctor.findUnique({ where: { id: visitingDoctorId } });
            if (!vd)
                return res.status(400).json({ error: `Visiting Doctor ID ${visitingDoctorId} not found` });
        }
        if (data.doctorId) {
            const doc = yield prisma_1.prisma.doctor.findUnique({ where: { id: data.doctorId } });
            if (!doc)
                return res.status(400).json({ error: `Doctor ID ${data.doctorId} not found` });
        }
        if (data.anesthesiologistId) {
            const an = yield prisma_1.prisma.doctor.findUnique({ where: { id: data.anesthesiologistId } });
            if (!an)
                return res.status(400).json({ error: `Anesthesiologist ID ${data.anesthesiologistId} not found` });
        }
        if (data.admissionType === 'SURGERY' && surgeryPackageId) {
            const pkg = yield prisma_1.prisma.surgeryPackage.findUnique({ where: { id: surgeryPackageId } });
            if (pkg) {
                const billingResult = (0, surgeryBilling_service_1.calculateGoldenFormula)(Number(pkg.price), data.consumablesAmount, data.team);
                basePackagePrice = Number(billingResult.basePackagePrice);
                initialTotalAmount = Number(billingResult.grossTotal);
                hospitalFee = Number(billingResult.hospitalFee);
                surgeonShare = Number(billingResult.surgeonShare);
                anesthesiaShare = Number(billingResult.anesthesiaShare);
                hospitalShareNet = Number(billingResult.hospitalShareNet);
            }
        }
        else {
            // Fallback for ward logic if base package is missing
            if (data.surgeonFeeActual) {
                initialTotalAmount += data.surgeonFeeActual;
            }
        }
        // Apply external party discount to total amount
        if (externalPartyId) {
            let discountRate = 0;
            if (data.coverageOverride !== undefined && data.coverageOverride !== null) {
                // Manual override
                discountRate = data.coverageOverride;
            }
            else {
                const externalParty = yield prisma_1.prisma.externalParty.findUnique({ where: { id: externalPartyId } });
                if (externalParty && externalParty.discountRate) {
                    discountRate = Number(externalParty.discountRate);
                }
            }
            if (discountRate > 0) {
                initialTotalAmount = initialTotalAmount * (1 - discountRate / 100);
            }
        }
        const admissionNumber = yield generateAdmissionNumber();
        const admittedAt = data.admissionTime ? new Date(data.admissionTime) : new Date();
        const admission = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            // 1. Create admission
            const newAdm = yield tx.hmsAdmission.create({
                data: {
                    admissionNumber,
                    patientId: patient.id,
                    admissionType: data.admissionType,
                    billingMode: data.billingMode,
                    externalPartyId,
                    coverageOverride: data.coverageOverride,
                    bedId,
                    nightlyRate: data.nightlyRate,
                    surgeryPackageId,
                    visitingDoctorId,
                    doctorId: data.doctorId || null,
                    anesthesiologistId: data.anesthesiologistId || null,
                    surgeonFeeActual: data.surgeonFeeActual,
                    basePackagePrice,
                    consumablesAmount: data.consumablesAmount,
                    hospitalFee,
                    surgeonShare,
                    anesthesiaShare,
                    hospitalShareNet,
                    motherAdmissionId,
                    notes: data.notes,
                    totalAmount: initialTotalAmount,
                    totalPaid: data.depositAmount,
                    admittedAt,
                    createdByUserId: userId
                }
            });
            // 2. Mark bed occupied if provided
            if (bedId) {
                yield tx.roomBed.update({
                    where: { id: bedId },
                    data: { status: 'OCCUPIED' }
                });
            }
            // 3. Register surgery team if provided
            if (data.team && data.team.length > 0) {
                const billingResult = (0, surgeryBilling_service_1.calculateGoldenFormula)(basePackagePrice, data.consumablesAmount, data.team);
                yield tx.hmsSurgeryTeam.createMany({
                    data: billingResult.teamShares.map(t => ({
                        admissionId: newAdm.id,
                        doctorId: t.doctorId,
                        role: t.role,
                        percentageShare: Number(t.percentageShare),
                        feeAmount: Number(t.feeAmount)
                    }))
                });
            }
            else if (data.admissionType === 'SURGERY' && (data.doctorId || data.anesthesiologistId)) {
                // Fallback for legacy creation: create team records from old fields
                const remainingBalance = basePackagePrice - hospitalFee;
                const legacyTeam = [];
                if (data.doctorId) {
                    legacyTeam.push({
                        admissionId: newAdm.id,
                        doctorId: data.doctorId,
                        role: 'PRIMARY_SURGEON',
                        percentageShare: 40,
                        feeAmount: (remainingBalance * 0.40)
                    });
                }
                if (data.anesthesiologistId) {
                    legacyTeam.push({
                        admissionId: newAdm.id,
                        doctorId: data.anesthesiologistId,
                        role: 'ANESTHESIOLOGIST',
                        percentageShare: 10,
                        feeAmount: (remainingBalance * 0.10)
                    });
                }
                if (legacyTeam.length > 0) {
                    yield tx.hmsSurgeryTeam.createMany({ data: legacyTeam });
                }
            }
            // 4. Register deposit payment if > 0
            if (data.depositAmount > 0) {
                yield tx.hmsAdmissionPayment.create({
                    data: {
                        admissionId: newAdm.id,
                        amount: data.depositAmount,
                        paymentMethod: data.depositMethod,
                        note: 'Initial Deposit',
                        collectedByUserId: userId
                    }
                });
            }
            return newAdm;
        }));
        // Audit Log
        yield (0, audit_service_1.logAction)(userId, 'CREATE', 'HmsAdmission', admission.id, `Admitted patient: ${data.patientName} (${admission.admissionNumber})`, req.ip);
        return res.status(201).json(Object.assign(Object.assign({}, admission), { admissionNumber: admission.admissionNumber }));
    }
    catch (error) {
        console.error('Error creating admission:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        // Handle Prisma Foreign Key Errors (P2003)
        if (error.code === 'P2003') {
            const field = ((_b = error.meta) === null || _b === void 0 ? void 0 : _b.field_name) || 'unknown field';
            return res.status(400).json({
                error: `Foreign key constraint failed on ${field}. One of the referenced records (Doctor, Bed, Room, etc.) does not exist.`,
                details: error.meta
            });
        }
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createAdmission = createAdmission;
const getActiveAdmissions = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const admissions = yield prisma_1.prisma.hmsAdmission.findMany({
            where: { status: 'ACTIVE' },
            include: {
                patient: { select: { firstName: true, lastName: true, mRN: true } },
                bed: { select: { ward: true, roomNumber: true, bedLabel: true } },
                surgeryPackage: { select: { name: true } },
                doctor: { select: { name: true } },
                externalParty: { select: { name: true } }
            },
            orderBy: { admittedAt: 'desc' }
        });
        return res.status(200).json(admissions);
    }
    catch (error) {
        console.error('Error fetching active admissions:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getActiveAdmissions = getActiveAdmissions;
const getAdmissionDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        const admission = yield prisma_1.prisma.hmsAdmission.findUnique({
            where: { id },
            include: {
                patient: true,
                bed: true,
                surgeryPackage: true,
                visitingDoctor: true,
                doctor: true,
                externalParty: true,
                createdBy: { select: { username: true } },
                surgeryTeam: {
                    include: { doctor: { select: { name: true, specialization: true } } }
                },
                payments: {
                    include: { collectedBy: { select: { username: true } } },
                    orderBy: { createdAt: 'desc' }
                },
                extraCharges: {
                    include: { performerDoctor: { select: { id: true, name: true } } },
                    orderBy: { createdAt: 'desc' }
                }
            }
        });
        if (!admission)
            return res.status(404).json({ error: 'Not found' });
        // Group extra charges by description / inventoryItemId
        const groupedChargesMap = new Map();
        admission.extraCharges.forEach(charge => {
            if (charge.isVoided)
                return; // Skip voided charges from grouped summary
            // safely check for inventoryItemId
            const invId = charge.inventoryItemId;
            // Use inventoryItemId as key if available, otherwise description
            const key = invId ? `inv_${invId}` : `desc_${charge.description}`;
            if (groupedChargesMap.has(key)) {
                const existing = groupedChargesMap.get(key);
                existing.quantity += charge.quantity;
                existing.totalAmount += (Number(charge.amount) * charge.quantity);
                existing.dates.push(charge.createdAt);
            }
            else {
                groupedChargesMap.set(key, {
                    description: charge.description,
                    inventoryItemId: invId,
                    unitAmount: Number(charge.amount),
                    quantity: charge.quantity,
                    totalAmount: Number(charge.amount) * charge.quantity,
                    dates: [charge.createdAt]
                });
            }
        });
        const groupedExtraCharges = Array.from(groupedChargesMap.values());
        // Calculate Stay Duration
        const dischargeDate = admission.dischargedAt || new Date();
        const stayDurationMs = dischargeDate.getTime() - new Date(admission.admittedAt).getTime();
        const stayDays = Math.ceil(stayDurationMs / (1000 * 60 * 60 * 24)) || 1;
        return res.status(200).json(Object.assign(Object.assign({}, admission), { groupedExtraCharges,
            stayDays }));
    }
    catch (error) {
        console.error('Error fetching admission details:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAdmissionDetails = getAdmissionDetails;
const dischargeAdmission = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        const admission = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const adm = yield tx.hmsAdmission.update({
                where: { id },
                data: {
                    status: 'DISCHARGED',
                    dischargedAt: new Date(),
                    isLocked: true
                }
            });
            if (adm.bedId) {
                yield tx.roomBed.update({
                    where: { id: adm.bedId },
                    data: { status: 'NEEDS_CLEANING' }
                });
            }
            return adm;
        }));
        // Audit Log
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (userId) {
            yield (0, audit_service_1.logAction)(userId, 'UPDATE', 'HmsAdmission', id, `Discharged patient (ID: ${id})`, req.ip);
        }
        return res.status(200).json(admission);
    }
    catch (error) {
        console.error('Error discharging admission:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.dischargeAdmission = dischargeAdmission;
const getAdmissions = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status, startDate, endDate, patientName } = req.query;
        const where = {};
        if (status)
            where.status = status;
        if (startDate || endDate) {
            where.admittedAt = {};
            if (startDate)
                where.admittedAt.gte = new Date(startDate);
            if (endDate)
                where.admittedAt.lte = new Date(endDate);
        }
        if (patientName) {
            where.patient = {
                OR: [
                    { firstName: { contains: patientName, mode: 'insensitive' } },
                    { lastName: { contains: patientName, mode: 'insensitive' } }
                ]
            };
        }
        const admissions = yield prisma_1.prisma.hmsAdmission.findMany({
            where,
            include: {
                patient: { select: { firstName: true, lastName: true, mRN: true } },
                bed: { select: { ward: true, roomNumber: true, bedLabel: true } },
                surgeryPackage: { select: { name: true } },
                doctor: { select: { name: true } },
                visitingDoctor: { select: { name: true } },
                externalParty: { select: { name: true } }
            },
            orderBy: { admittedAt: 'desc' }
        });
        return res.status(200).json(admissions);
    }
    catch (error) {
        console.error('Error fetching admissions:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getAdmissions = getAdmissions;
const updateSurgeryTeam = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid ID' });
        const schema = zod_1.z.object({
            team: zod_1.z.array(zod_1.z.object({
                doctorId: zod_1.z.number(),
                role: zod_1.z.string(),
                percentageShare: zod_1.z.number(),
                shareType: zod_1.z.enum(['PERCENT', 'FIXED']).optional().default('PERCENT')
            }))
        });
        const { team } = schema.parse(req.body);
        const admission = yield prisma_1.prisma.hmsAdmission.findUnique({
            where: { id },
            include: { surgeryPackage: true }
        });
        if (!admission)
            return res.status(404).json({ error: 'Admission not found' });
        if (admission.isLocked)
            return res.status(400).json({ error: 'Admission is locked' });
        // Recalculate billing based on new team
        const basePrice = Number(admission.basePackagePrice || 0);
        const consumables = Number(admission.consumablesAmount || 0);
        const billingResult = (0, surgeryBilling_service_1.calculateGoldenFormula)(basePrice, consumables, team);
        const updatedAdmission = yield prisma_1.prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            // 1. Delete existing team
            yield tx.hmsSurgeryTeam.deleteMany({ where: { admissionId: id } });
            // 2. Create new team records
            yield tx.hmsSurgeryTeam.createMany({
                data: billingResult.teamShares.map(t => ({
                    admissionId: id,
                    doctorId: t.doctorId,
                    role: t.role,
                    percentageShare: Number(t.percentageShare),
                    feeAmount: Number(t.feeAmount)
                }))
            });
            // 3. Update admission financial summary
            return yield tx.hmsAdmission.update({
                where: { id },
                data: {
                    hospitalFee: billingResult.hospitalFee,
                    surgeonShare: billingResult.surgeonShare,
                    anesthesiaShare: billingResult.anesthesiaShare,
                    hospitalShareNet: billingResult.hospitalShareNet,
                    // Re-calculate total amount (in case discount was applied it should stay applied to the new gross)
                    totalAmount: billingResult.grossTotal.mul(admission.externalPartyId ?
                        (new library_1.Decimal(1)).sub(new library_1.Decimal(Number(admission.coverageOverride || 0)).div(100)) :
                        1)
                }
            });
        }));
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (userId) {
            yield (0, audit_service_1.logAction)(userId, 'UPDATE', 'HmsAdmission', id, `Updated surgery team for ${admission.admissionNumber}`, req.ip);
        }
        return res.status(200).json(updatedAdmission);
    }
    catch (error) {
        console.error('Error updating surgery team:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateSurgeryTeam = updateSurgeryTeam;
