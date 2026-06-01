import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';
import { logAction } from '../services/audit.service';

// Bed creation schema
const createBedSchema = z.object({
    ward: z.string(),
    roomNumber: z.string(),
    bedLabel: z.string(),
    notes: z.string().optional()
});

// Update status schema
const updateStatusSchema = z.object({
    status: z.enum(['AVAILABLE', 'OCCUPIED', 'NEEDS_CLEANING'])
});

// Get all beds grouped by ward or flat
export const getBeds = async (req: Request, res: Response) => {
    try {
        const beds = await prisma.roomBed.findMany({
            orderBy: [
                { ward: 'asc' },
                { roomNumber: 'asc' },
                { bedLabel: 'asc' }
            ],
            include: {
                admissions: {
                    where: { status: 'ACTIVE' },
                    include: {
                        patient: {
                            select: { firstName: true, lastName: true, mRN: true }
                        }
                    }
                }
            }
        });

        return res.status(200).json(beds);
    } catch (error) {
        console.error('Error fetching beds:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Returns distinct rooms grouped by (ward, roomNumber).
 * Each room entry includes the ID of the first AVAILABLE bed in it (or null if full).
 * This allows the front-end to show a simple "Room" dropdown.
 */
export const getRooms = async (req: Request, res: Response) => {
    try {
        const beds = await prisma.roomBed.findMany({
            orderBy: [
                { ward: 'asc' },
                { roomNumber: 'asc' },
                { bedLabel: 'asc' }
            ]
        });

        // Group by ward + roomNumber
        const roomMap = new Map<string, { ward: string; roomNumber: string; availableBedId: number | null; totalBeds: number; availableBeds: number }>();

        for (const bed of beds) {
            const key = `${bed.ward}::${bed.roomNumber}`;
            if (!roomMap.has(key)) {
                roomMap.set(key, {
                    ward: bed.ward,
                    roomNumber: bed.roomNumber,
                    availableBedId: null,
                    totalBeds: 0,
                    availableBeds: 0
                });
            }
            const room = roomMap.get(key)!;
            room.totalBeds++;
            if (bed.status === 'AVAILABLE') {
                room.availableBeds++;
                if (!room.availableBedId) room.availableBedId = bed.id; // first available
            }
        }

        const rooms = Array.from(roomMap.values());
        return res.status(200).json(rooms);
    } catch (error) {
        console.error('Error fetching rooms:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Admin: Create new bed
export const createBed = async (req: Request, res: Response) => {
    try {
        const data = createBedSchema.parse(req.body);

        const existing = await prisma.roomBed.findFirst({
            where: {
                ward: data.ward,
                roomNumber: data.roomNumber,
                bedLabel: data.bedLabel
            }
        });

        if (existing) {
            return res.status(400).json({ error: 'Bed already exists in this ward and room' });
        }

        const bed = await prisma.roomBed.create({ data });

        // Audit Log
        const userId = (req as any).user?.id;
        if (userId) {
            await logAction(userId, 'CREATE', 'RoomBed', bed.id, `Created bed: ${bed.bedLabel} in ${bed.ward} ${bed.roomNumber}`, req.ip);
        }

        return res.status(201).json(bed);
    } catch (error: any) {
        console.error('Error creating bed:', error);
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.issues });
        }
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// Update bed status (e.g. NEEDS_CLEANING -> AVAILABLE)
export const updateBedStatus = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const { status } = updateStatusSchema.parse(req.body);

        if (isNaN(id)) return res.status(400).json({ error: 'Invalid bed ID' });

        // If changing to Available, make sure no active admission exists
        if (status === 'AVAILABLE') {
            const activeAdmission = await prisma.hmsAdmission.findFirst({
                where: { bedId: id, status: 'ACTIVE' }
            });
            if (activeAdmission) {
                return res.status(400).json({ error: 'Cannot mark as available; bed has an active admission' });
            }
        }

        const bed = await prisma.roomBed.update({
            where: { id },
            data: { status }
        });

        return res.status(200).json(bed);
    } catch (error: any) {
        console.error('Error updating bed status:', error);
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// ── Room-level CRUD ───────────────────────────────────────────────────────────

const createRoomSchema = z.object({
    ward: z.string().min(1),
    roomNumber: z.string().min(1),
    capacity: z.number().int().min(1).max(20)
});

/** Create a room: inserts `capacity` bed records labelled 1…N */
export const createRoom = async (req: Request, res: Response) => {
    try {
        const { ward, roomNumber, capacity } = createRoomSchema.parse(req.body);

        const existing = await prisma.roomBed.findFirst({ where: { ward, roomNumber } });
        if (existing) return res.status(400).json({ error: 'Room already exists' });

        const beds = Array.from({ length: capacity }, (_, i) => ({
            ward,
            roomNumber,
            bedLabel: String(i + 1),
        }));

        await prisma.roomBed.createMany({ data: beds });

        // Audit Log
        const userId = (req as any).user?.id;
        if (userId) {
            await logAction(userId, 'CREATE', 'Room', 0, `Created room ${roomNumber} in ${ward} with capacity ${capacity}`, req.ip);
        }

        return res.status(201).json({ ward, roomNumber, capacity });
    } catch (error: any) {
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

/** Update room: adjust capacity by adding or removing beds */
export const updateRoom = async (req: Request, res: Response) => {
    try {
        const { ward, roomNumber } = req.params as { ward: string; roomNumber: string };
        const { capacity, newWard, newRoomNumber } = z.object({
            capacity: z.number().int().min(1).max(20).optional(),
            newWard: z.string().min(1).optional(),
            newRoomNumber: z.string().min(1).optional()
        }).parse(req.body);

        const currentBeds = await prisma.roomBed.findMany({ where: { ward, roomNumber }, orderBy: { bedLabel: 'asc' } });
        if (currentBeds.length === 0) return res.status(404).json({ error: 'Room not found' });

        // Rename ward/roomNumber if requested
        const targetWard = newWard || ward;
        const targetRoom = newRoomNumber || roomNumber;

        if (capacity !== undefined) {
            const current = currentBeds.length;
            if (capacity > current) {
                // Add more beds
                const newBeds = Array.from({ length: capacity - current }, (_, i) => ({
                    ward: targetWard,
                    roomNumber: targetRoom,
                    bedLabel: String(current + i + 1)
                }));
                await prisma.roomBed.createMany({ data: newBeds });
            } else if (capacity < current) {
                // Remove beds from the end — only if not occupied
                const toRemove = currentBeds.slice(capacity);
                const occupiedIds = toRemove.filter(b => b.status !== 'AVAILABLE').map(b => b.id);
                if (occupiedIds.length > 0) return res.status(400).json({ error: 'Cannot reduce capacity: some beds are occupied or need cleaning' });
                await prisma.roomBed.deleteMany({ where: { id: { in: toRemove.map(b => b.id) } } });
            }
        }

        // Rename
        if (newWard || newRoomNumber) {
            await prisma.roomBed.updateMany({ where: { ward, roomNumber }, data: { ward: targetWard, roomNumber: targetRoom } });
        }

        return res.status(200).json({ ward: targetWard, roomNumber: targetRoom });
    } catch (error: any) {
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
};

/** Delete entire room (all its beds). Blocked if any bed has an active admission. */
export const deleteRoom = async (req: Request, res: Response) => {
    try {
        const { ward, roomNumber } = req.params as { ward: string; roomNumber: string };

        const beds = await prisma.roomBed.findMany({ where: { ward, roomNumber } });
        if (beds.length === 0) return res.status(404).json({ error: 'Room not found' });

        const bedIds = beds.map(b => b.id);
        const active = await prisma.hmsAdmission.findFirst({
            where: { bedId: { in: bedIds }, status: 'ACTIVE' }
        });
        if (active) return res.status(400).json({ error: 'Cannot delete: room has active admissions' });

        await prisma.roomBed.deleteMany({ where: { id: { in: bedIds } } });
        return res.status(200).json({ deleted: bedIds.length });
    } catch (error: any) {
        return res.status(500).json({ error: 'Internal server error' });
    }
};
