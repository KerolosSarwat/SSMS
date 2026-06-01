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
exports.deleteHeaderImage = exports.updateSettings = exports.getSettings = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const settingsSchema = zod_1.z.object({
    systemName: zod_1.z.string().optional().nullable(),
    paperSize: zod_1.z.enum(['A4', 'A5', 'A6']).optional(),
    headerImageUrl: zod_1.z.string().optional().nullable(),
    printLanguage: zod_1.z.enum(['en', 'ar']).optional(),
});
// Get current system settings (public endpoint)
const getSettings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Get the first (and should be only) settings record
        let settings = yield prisma_1.prisma.systemSettings.findFirst();
        // If no settings exist, create default settings
        if (!settings) {
            settings = yield prisma_1.prisma.systemSettings.create({
                data: {
                    paperSize: 'A6',
                    printLanguage: 'en',
                },
            });
        }
        return res.json(settings);
    }
    catch (error) {
        console.error('Get settings error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getSettings = getSettings;
// Update system settings (admin only)
const updateSettings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = settingsSchema.parse(req.body);
        // Get existing settings or create if none exist
        let settings = yield prisma_1.prisma.systemSettings.findFirst();
        if (!settings) {
            settings = yield prisma_1.prisma.systemSettings.create({
                data: {
                    systemName: data.systemName,
                    paperSize: data.paperSize || 'A6',
                    headerImageUrl: data.headerImageUrl,
                    printLanguage: data.printLanguage || 'en',
                },
            });
        }
        else {
            settings = yield prisma_1.prisma.systemSettings.update({
                where: { id: settings.id },
                data: Object.assign(Object.assign(Object.assign(Object.assign({}, (data.systemName !== undefined && { systemName: data.systemName })), (data.paperSize && { paperSize: data.paperSize })), (data.headerImageUrl !== undefined && { headerImageUrl: data.headerImageUrl })), (data.printLanguage && { printLanguage: data.printLanguage })),
            });
        }
        return res.json(settings);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Update settings error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateSettings = updateSettings;
// Delete header image (set to null)
const deleteHeaderImage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const settings = yield prisma_1.prisma.systemSettings.findFirst();
        if (!settings) {
            return res.status(404).json({ error: 'Settings not found' });
        }
        const updatedSettings = yield prisma_1.prisma.systemSettings.update({
            where: { id: settings.id },
            data: { headerImageUrl: null },
        });
        return res.json(updatedSettings);
    }
    catch (error) {
        console.error('Delete header image error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.deleteHeaderImage = deleteHeaderImage;
