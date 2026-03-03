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
exports.logAction = void 0;
const prisma_1 = require("../lib/prisma");
const logAction = (userId, action, entity, entityId, details, ipAddress) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield prisma_1.prisma.auditLog.create({
            data: {
                userId,
                action,
                entity,
                entityId,
                details,
                ipAddress
            }
        });
    }
    catch (error) {
        console.error("Failed to write audit log:", error);
        // Don't throw, as auditing failure shouldn't block the main action ideally,
        // though in high-compliance systems it might need to.
    }
});
exports.logAction = logAction;
