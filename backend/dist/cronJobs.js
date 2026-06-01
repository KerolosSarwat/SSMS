"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initCronJobs = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const backup_1 = require("./utils/backup");
const initCronJobs = () => {
    console.log('[Cron] Initializing cron jobs...');
    // Run daily at 02:00 AM
    node_cron_1.default.schedule('0 2 * * *', () => __awaiter(void 0, void 0, void 0, function* () {
        console.log('[Cron] Triggering daily database backup...');
        try {
            yield (0, backup_1.performBackup)();
            console.log('[Cron] Daily backup finished successfully.');
        }
        catch (error) {
            console.error('[Cron] Daily backup failed:', error);
        }
    }));
    // Run daily at 12:00 PM for HMS Ward/Nursery billing
    node_cron_1.default.schedule('0 12 * * *', () => __awaiter(void 0, void 0, void 0, function* () {
        try {
            console.log('[Cron] Running Daily Room Billing...');
            const { prisma } = yield Promise.resolve().then(() => __importStar(require('./lib/prisma')));
            const activeAdmissions = yield prisma.hmsAdmission.findMany({
                where: {
                    status: 'ACTIVE',
                    admissionType: { in: ['WARD', 'NURSERY'] },
                    OR: [
                        { nightlyRate: { not: null } },
                        { medicalSupervisionRate: { not: null } }
                    ]
                }
            });
            let billedCount = 0;
            const now = new Date();
            for (const admission of activeAdmissions) {
                if (!admission.nightlyRate && !admission.medicalSupervisionRate)
                    continue;
                // Calculate nights passed (24h blocks check at noon)
                const nightsSinceAdmission = Math.floor((now.getTime() - admission.admittedAt.getTime()) / (24 * 60 * 60 * 1000));
                yield prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
                    let admissionBilled = false;
                    // 1. Nightly Rate Logic
                    if (admission.nightlyRate) {
                        const existingNightCharges = yield tx.hmsExtraCharge.count({
                            where: {
                                admissionId: admission.id,
                                description: 'Automatic Nightly Room Charge'
                            }
                        });
                        if (nightsSinceAdmission > existingNightCharges) {
                            const nightsToBill = nightsSinceAdmission - existingNightCharges;
                            yield tx.hmsExtraCharge.create({
                                data: {
                                    admissionId: admission.id,
                                    description: 'Automatic Nightly Room Charge',
                                    amount: admission.nightlyRate,
                                    quantity: nightsToBill,
                                    isAutomatic: true
                                }
                            });
                            yield tx.hmsAdmission.update({
                                where: { id: admission.id },
                                data: {
                                    totalAmount: {
                                        increment: Number(admission.nightlyRate) * nightsToBill
                                    }
                                }
                            });
                            admissionBilled = true;
                        }
                    }
                    // 2. Medical Supervision Logic
                    if (admission.medicalSupervisionRate) {
                        const existingSupervisionCharges = yield tx.hmsExtraCharge.count({
                            where: {
                                admissionId: admission.id,
                                description: 'Automatic Medical Supervision Charge'
                            }
                        });
                        if (nightsSinceAdmission > existingSupervisionCharges) {
                            const nightsToBill = nightsSinceAdmission - existingSupervisionCharges;
                            yield tx.hmsExtraCharge.create({
                                data: {
                                    admissionId: admission.id,
                                    description: 'Automatic Medical Supervision Charge',
                                    amount: admission.medicalSupervisionRate,
                                    quantity: nightsToBill,
                                    isAutomatic: true
                                }
                            });
                            yield tx.hmsAdmission.update({
                                where: { id: admission.id },
                                data: {
                                    totalAmount: {
                                        increment: Number(admission.medicalSupervisionRate) * nightsToBill
                                    }
                                }
                            });
                            admissionBilled = true;
                        }
                    }
                    if (admissionBilled) {
                        billedCount++;
                    }
                }));
            }
            console.log(`[Cron] Daily room billing complete. Billed ${billedCount} admissions.`);
        }
        catch (error) {
            console.error('[Cron] Error running daily room billing:', error);
        }
    }));
    console.log('[Cron] Cron jobs scheduled.');
};
exports.initCronJobs = initCronJobs;
