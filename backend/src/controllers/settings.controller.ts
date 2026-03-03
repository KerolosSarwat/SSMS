import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const settingsSchema = z.object({
    systemName: z.string().optional().nullable(),
    paperSize: z.enum(['A4', 'A5', 'A6']).optional(),
    headerImageUrl: z.string().optional().nullable(),
    printLanguage: z.enum(['en', 'ar']).optional(),
});

// Get current system settings (public endpoint)
export const getSettings = async (req: Request, res: Response) => {
    try {
        // Get the first (and should be only) settings record
        let settings = await prisma.systemSettings.findFirst();

        // If no settings exist, create default settings
        if (!settings) {
            settings = await prisma.systemSettings.create({
                data: {
                    paperSize: 'A6',
                    printLanguage: 'en',
                },
            });
        }

        return res.json(settings);
    } catch (error) {
        console.error('Get settings error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Update system settings (admin only)
export const updateSettings = async (req: Request, res: Response) => {
    try {
        const data = settingsSchema.parse(req.body);

        // Get existing settings or create if none exist
        let settings = await prisma.systemSettings.findFirst();

        if (!settings) {
            settings = await prisma.systemSettings.create({
                data: {
                    systemName: data.systemName,
                    paperSize: data.paperSize || 'A6',
                    headerImageUrl: data.headerImageUrl,
                    printLanguage: data.printLanguage || 'en',
                },
            });
        } else {
            settings = await prisma.systemSettings.update({
                where: { id: settings.id },
                data: {
                    ...(data.systemName !== undefined && { systemName: data.systemName }),
                    ...(data.paperSize && { paperSize: data.paperSize }),
                    ...(data.headerImageUrl !== undefined && { headerImageUrl: data.headerImageUrl }),
                    ...(data.printLanguage && { printLanguage: data.printLanguage }),
                },
            });
        }

        return res.json(settings);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues[0].message });
        }
        console.error('Update settings error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Delete header image (set to null)
export const deleteHeaderImage = async (req: Request, res: Response) => {
    try {
        const settings = await prisma.systemSettings.findFirst();

        if (!settings) {
            return res.status(404).json({ error: 'Settings not found' });
        }

        const updatedSettings = await prisma.systemSettings.update({
            where: { id: settings.id },
            data: { headerImageUrl: null },
        });

        return res.json(updatedSettings);
    } catch (error) {
        console.error('Delete header image error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
