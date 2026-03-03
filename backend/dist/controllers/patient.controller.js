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
exports.searchPatients = exports.getPatients = exports.createPatient = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const patientSchema = zod_1.z.object({
    firstName: zod_1.z.string().min(1),
    lastName: zod_1.z.string().min(1),
    dateOfBirth: zod_1.z.string().datetime(), // ISO 8601
    phone: zod_1.z.string().optional(),
    email: zod_1.z.string().email().optional(),
    mRN: zod_1.z.string().min(1), // Medical Record Number
    externalPartyId: zod_1.z.number().optional()
});
const createPatient = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = patientSchema.parse(req.body);
        // Check if patient exists
        const existing = yield prisma_1.prisma.patient.findUnique({
            where: { mRN: data.mRN }
        });
        if (existing) {
            return res.status(409).json({ error: "Patient with this MRN already exists" });
        }
        const patient = yield prisma_1.prisma.patient.create({
            data: Object.assign(Object.assign({}, data), { dateOfBirth: new Date(data.dateOfBirth), externalPartyId: data.externalPartyId })
        });
        return res.status(201).json(patient);
    }
    catch (error) {
        return res.status(400).json({ error: error.message || "Failed to create patient" });
    }
});
exports.createPatient = createPatient;
const getPatients = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const patients = yield prisma_1.prisma.patient.findMany({
            orderBy: { lastName: 'asc' },
            include: { externalParty: true }
        });
        return res.json(patients);
    }
    catch (error) {
        return res.status(500).json({ error: "Failed to fetch patients" });
    }
});
exports.getPatients = getPatients;
const searchPatients = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { q } = req.query;
        if (!q || typeof q !== 'string')
            return res.status(400).json({ error: "Query parameter 'q' is required" });
        const patients = yield prisma_1.prisma.patient.findMany({
            where: {
                OR: [
                    { firstName: { contains: q, mode: 'insensitive' } },
                    { lastName: { contains: q, mode: 'insensitive' } },
                    { mRN: { contains: q, mode: 'insensitive' } }
                ]
            }
        });
        return res.json(patients);
    }
    catch (error) {
        return res.status(500).json({ error: "Search failed" });
    }
});
exports.searchPatients = searchPatients;
