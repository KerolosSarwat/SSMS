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
exports.deleteExternalParty = exports.updateExternalParty = exports.createExternalParty = exports.getExternalParties = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const externalPartySchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Name is required'),
    discountRate: zod_1.z.number().min(0).max(100),
});
const getExternalParties = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const parties = yield prisma_1.prisma.externalParty.findMany({
            orderBy: { name: 'asc' },
        });
        return res.json(parties);
    }
    catch (error) {
        return res.status(500).json({ error: 'Failed to fetch external parties' });
    }
});
exports.getExternalParties = getExternalParties;
const createExternalParty = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = externalPartySchema.parse(req.body);
        const party = yield prisma_1.prisma.externalParty.create({
            data: {
                name: data.name,
                discountRate: data.discountRate,
            },
        });
        return res.status(201).json(party);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        // Check for unique constraint violation
        if (error.code === 'P2002') {
            return res.status(409).json({ error: 'External party with this name already exists' });
        }
        return res.status(500).json({ error: 'Failed to create external party' });
    }
});
exports.createExternalParty = createExternalParty;
const updateExternalParty = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const data = externalPartySchema.parse(req.body);
        const party = yield prisma_1.prisma.externalParty.update({
            where: { id: parseInt(id) },
            data: {
                name: data.name,
                discountRate: data.discountRate,
            },
        });
        return res.json(party);
    }
    catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'External party not found' });
        }
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        return res.status(500).json({ error: 'Failed to update external party' });
    }
});
exports.updateExternalParty = updateExternalParty;
const deleteExternalParty = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prisma_1.prisma.externalParty.delete({
            where: { id: parseInt(id) },
        });
        return res.status(204).send();
    }
    catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'External party not found' });
        }
        return res.status(500).json({ error: 'Failed to delete external party' });
    }
});
exports.deleteExternalParty = deleteExternalParty;
