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
exports.deleteRoom = exports.updateRoom = exports.createRoom = exports.updateBedStatus = exports.createBed = exports.getRooms = exports.getBeds = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const audit_service_1 = require("../services/audit.service");
// Bed creation schema
const createBedSchema = zod_1.z.object({
    ward: zod_1.z.string(),
    roomNumber: zod_1.z.string(),
    bedLabel: zod_1.z.string(),
    notes: zod_1.z.string().optional()
});
// Update status schema
const updateStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['AVAILABLE', 'OCCUPIED', 'NEEDS_CLEANING'])
});
// Get all beds grouped by ward or flat
const getBeds = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const beds = yield prisma_1.prisma.roomBed.findMany({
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
    }
    catch (error) {
        console.error('Error fetching beds:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getBeds = getBeds;
/**
 * Returns distinct rooms grouped by (ward, roomNumber).
 * Each room entry includes the ID of the first AVAILABLE bed in it (or null if full).
 * This allows the front-end to show a simple "Room" dropdown.
 */
const getRooms = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const beds = yield prisma_1.prisma.roomBed.findMany({
            orderBy: [
                { ward: 'asc' },
                { roomNumber: 'asc' },
                { bedLabel: 'asc' }
            ]
        });
        // Group by ward + roomNumber
        const roomMap = new Map();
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
            const room = roomMap.get(key);
            room.totalBeds++;
            if (bed.status === 'AVAILABLE') {
                room.availableBeds++;
                if (!room.availableBedId)
                    room.availableBedId = bed.id; // first available
            }
        }
        const rooms = Array.from(roomMap.values());
        return res.status(200).json(rooms);
    }
    catch (error) {
        console.error('Error fetching rooms:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getRooms = getRooms;
// Admin: Create new bed
const createBed = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const data = createBedSchema.parse(req.body);
        const existing = yield prisma_1.prisma.roomBed.findFirst({
            where: {
                ward: data.ward,
                roomNumber: data.roomNumber,
                bedLabel: data.bedLabel
            }
        });
        if (existing) {
            return res.status(400).json({ error: 'Bed already exists in this ward and room' });
        }
        const bed = yield prisma_1.prisma.roomBed.create({ data });
        // Audit Log
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (userId) {
            yield (0, audit_service_1.logAction)(userId, 'CREATE', 'RoomBed', bed.id, `Created bed: ${bed.bedLabel} in ${bed.ward} ${bed.roomNumber}`, req.ip);
        }
        return res.status(201).json(bed);
    }
    catch (error) {
        console.error('Error creating bed:', error);
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.issues });
        }
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createBed = createBed;
// Update bed status (e.g. NEEDS_CLEANING -> AVAILABLE)
const updateBedStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id);
        const { status } = updateStatusSchema.parse(req.body);
        if (isNaN(id))
            return res.status(400).json({ error: 'Invalid bed ID' });
        // If changing to Available, make sure no active admission exists
        if (status === 'AVAILABLE') {
            const activeAdmission = yield prisma_1.prisma.hmsAdmission.findFirst({
                where: { bedId: id, status: 'ACTIVE' }
            });
            if (activeAdmission) {
                return res.status(400).json({ error: 'Cannot mark as available; bed has an active admission' });
            }
        }
        const bed = yield prisma_1.prisma.roomBed.update({
            where: { id },
            data: { status }
        });
        return res.status(200).json(bed);
    }
    catch (error) {
        console.error('Error updating bed status:', error);
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateBedStatus = updateBedStatus;
// ── Room-level CRUD ───────────────────────────────────────────────────────────
const createRoomSchema = zod_1.z.object({
    ward: zod_1.z.string().min(1),
    roomNumber: zod_1.z.string().min(1),
    capacity: zod_1.z.number().int().min(1).max(20)
});
/** Create a room: inserts `capacity` bed records labelled 1…N */
const createRoom = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { ward, roomNumber, capacity } = createRoomSchema.parse(req.body);
        const existing = yield prisma_1.prisma.roomBed.findFirst({ where: { ward, roomNumber } });
        if (existing)
            return res.status(400).json({ error: 'Room already exists' });
        const beds = Array.from({ length: capacity }, (_, i) => ({
            ward,
            roomNumber,
            bedLabel: String(i + 1),
        }));
        yield prisma_1.prisma.roomBed.createMany({ data: beds });
        // Audit Log
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (userId) {
            yield (0, audit_service_1.logAction)(userId, 'CREATE', 'Room', 0, `Created room ${roomNumber} in ${ward} with capacity ${capacity}`, req.ip);
        }
        return res.status(201).json({ ward, roomNumber, capacity });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.createRoom = createRoom;
/** Update room: adjust capacity by adding or removing beds */
const updateRoom = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { ward, roomNumber } = req.params;
        const { capacity, newWard, newRoomNumber } = zod_1.z.object({
            capacity: zod_1.z.number().int().min(1).max(20).optional(),
            newWard: zod_1.z.string().min(1).optional(),
            newRoomNumber: zod_1.z.string().min(1).optional()
        }).parse(req.body);
        const currentBeds = yield prisma_1.prisma.roomBed.findMany({ where: { ward, roomNumber }, orderBy: { bedLabel: 'asc' } });
        if (currentBeds.length === 0)
            return res.status(404).json({ error: 'Room not found' });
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
                yield prisma_1.prisma.roomBed.createMany({ data: newBeds });
            }
            else if (capacity < current) {
                // Remove beds from the end — only if not occupied
                const toRemove = currentBeds.slice(capacity);
                const occupiedIds = toRemove.filter(b => b.status !== 'AVAILABLE').map(b => b.id);
                if (occupiedIds.length > 0)
                    return res.status(400).json({ error: 'Cannot reduce capacity: some beds are occupied or need cleaning' });
                yield prisma_1.prisma.roomBed.deleteMany({ where: { id: { in: toRemove.map(b => b.id) } } });
            }
        }
        // Rename
        if (newWard || newRoomNumber) {
            yield prisma_1.prisma.roomBed.updateMany({ where: { ward, roomNumber }, data: { ward: targetWard, roomNumber: targetRoom } });
        }
        return res.status(200).json({ ward: targetWard, roomNumber: targetRoom });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.updateRoom = updateRoom;
/** Delete entire room (all its beds). Blocked if any bed has an active admission. */
const deleteRoom = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { ward, roomNumber } = req.params;
        const beds = yield prisma_1.prisma.roomBed.findMany({ where: { ward, roomNumber } });
        if (beds.length === 0)
            return res.status(404).json({ error: 'Room not found' });
        const bedIds = beds.map(b => b.id);
        const active = yield prisma_1.prisma.hmsAdmission.findFirst({
            where: { bedId: { in: bedIds }, status: 'ACTIVE' }
        });
        if (active)
            return res.status(400).json({ error: 'Cannot delete: room has active admissions' });
        yield prisma_1.prisma.roomBed.deleteMany({ where: { id: { in: bedIds } } });
        return res.status(200).json({ deleted: bedIds.length });
    }
    catch (error) {
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.deleteRoom = deleteRoom;
