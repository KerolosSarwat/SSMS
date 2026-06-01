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
exports.addStockToItem = exports.listInventoryItems = exports.createInventoryItem = void 0;
const prisma_1 = require("../lib/prisma");
const zod_1 = require("zod");
const inventory_service_1 = require("../services/inventory.service");
const audit_service_1 = require("../services/audit.service");
const createItemSchema = zod_1.z.object({
    name: zod_1.z.string(),
    category: zod_1.z.enum(['MEDICATION', 'SUPPLY', 'CONSUMABLE', 'OTHER']),
    unit: zod_1.z.enum(['BOX', 'PIECE', 'VIAL', 'AMP', 'TABLET', 'BOTTLE', 'PACK', 'TUBE']),
    costPrice: zod_1.z.number().min(0),
    sellingPrice: zod_1.z.number().min(0),
    description: zod_1.z.string().optional(),
    reorderLevel: zod_1.z.number().int().min(0).optional()
});
const addStockSchema = zod_1.z.object({
    batchNumber: zod_1.z.string(),
    expiryDate: zod_1.z.string().transform(str => new Date(str)),
    quantity: zod_1.z.number().int().min(1),
    notes: zod_1.z.string().optional()
});
const createInventoryItem = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const data = createItemSchema.parse(req.body);
        const item = yield prisma_1.prisma.inventoryItem.create({
            data
        });
        // Audit Log
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (userId) {
            yield (0, audit_service_1.logAction)(userId, 'CREATE', 'InventoryItem', item.id, `Created item: ${item.name}`, req.ip);
        }
        return res.status(201).json(item);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
});
exports.createInventoryItem = createInventoryItem;
const listInventoryItems = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const items = yield prisma_1.prisma.inventoryItem.findMany({
            include: {
                batches: {
                    where: {
                        stockLevel: { gt: 0 },
                        expiryDate: { gte: new Date() }
                    }
                }
            }
        });
        // Calculate total stock per item
        const result = items.map((item) => (Object.assign(Object.assign({}, item), { totalStock: item.batches.reduce((sum, b) => sum + b.stockLevel, 0) })));
        return res.json(result);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
});
exports.listInventoryItems = listInventoryItems;
const addStockToItem = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const itemId = parseInt(req.params.id);
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (isNaN(itemId))
            return res.status(400).json({ error: 'Invalid item ID' });
        if (!userId)
            return res.status(401).json({ error: 'Unauthorized' });
        const data = addStockSchema.parse(req.body);
        const batch = yield (0, inventory_service_1.addStock)(itemId, data.batchNumber, data.expiryDate, data.quantity, userId, data.notes);
        // Audit Log
        yield (0, audit_service_1.logAction)(userId, 'UPDATE', 'InventoryItem', itemId, `Added stock: ${data.quantity} (Batch: ${data.batchNumber})`, req.ip);
        return res.status(201).json(batch);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError)
            return res.status(400).json({ error: error.issues });
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
});
exports.addStockToItem = addStockToItem;
