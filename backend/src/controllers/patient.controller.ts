import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const patientSchema = z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    dateOfBirth: z.string().datetime(), // ISO 8601
    phone: z.string().optional(),
    email: z.string().email().optional(),
    mRN: z.string().min(1), // Medical Record Number
    externalPartyId: z.number().optional()
});

export const createPatient = async (req: Request, res: Response) => {
    try {
        const data = patientSchema.parse(req.body);

        // Check if patient exists
        const existing = await prisma.patient.findUnique({
            where: { mRN: data.mRN }
        });

        if (existing) {
            return res.status(409).json({ error: "Patient with this MRN already exists" });
        }

        const patient = await prisma.patient.create({
            data: {
                ...data,
                dateOfBirth: new Date(data.dateOfBirth),
                externalPartyId: data.externalPartyId
            }
        });

        return res.status(201).json(patient);
    } catch (error: any) {
        return res.status(400).json({ error: error.message || "Failed to create patient" });
    }
};

export const getPatients = async (req: Request, res: Response) => {
    try {
        const patients = await prisma.patient.findMany({
            orderBy: { lastName: 'asc' },
            include: { externalParty: true }
        });
        return res.json(patients);
    } catch (error) {
        return res.status(500).json({ error: "Failed to fetch patients" });
    }
};

export const searchPatients = async (req: Request, res: Response) => {
    try {
        const { q } = req.query;
        if (!q || typeof q !== 'string') return res.status(400).json({ error: "Query parameter 'q' is required" });

        const patients = await prisma.patient.findMany({
            where: {
                OR: [
                    { firstName: { contains: q, mode: 'insensitive' } },
                    { lastName: { contains: q, mode: 'insensitive' } },
                    { mRN: { contains: q, mode: 'insensitive' } }
                ]
            }
        });
        return res.json(patients);
    } catch (error) {
        return res.status(500).json({ error: "Search failed" });
    }
}
