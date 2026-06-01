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
exports.getDailyRevenueSummary = exports.getClinicCapacity = void 0;
const prisma_1 = require("../lib/prisma");
const date_fns_1 = require("date-fns");
const getClinicCapacity = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const todayStart = (0, date_fns_1.startOfDay)(new Date());
        const todayEnd = (0, date_fns_1.endOfDay)(new Date());
        const clinics = yield prisma_1.prisma.clinic.findMany({
            include: {
                _count: {
                    select: {
                        appointments: {
                            where: {
                                startTime: {
                                    gte: todayStart,
                                    lte: todayEnd
                                },
                                status: { not: 'CANCELLED' }
                            }
                        }
                    }
                }
            }
        });
        const capacityData = clinics.map(clinic => {
            const currentLoad = clinic._count.appointments;
            const maxCapacity = clinic.maxBookingsPerDay || 50;
            const loadPercentage = (currentLoad / maxCapacity) * 100;
            let status = 'STABLE';
            if (loadPercentage >= 90)
                status = 'CRITICAL';
            else if (loadPercentage >= 75)
                status = 'NEAR_CAPACITY';
            else if (loadPercentage <= 30)
                status = 'LOW';
            return {
                id: clinic.id,
                name: clinic.name,
                currentLoad,
                maxCapacity,
                loadPercentage,
                status
            };
        });
        return res.status(200).json(capacityData);
    }
    catch (error) {
        console.error('Error fetching clinic capacity:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getClinicCapacity = getClinicCapacity;
const getDailyRevenueSummary = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const todayStart = (0, date_fns_1.startOfDay)(new Date());
        const todayEnd = (0, date_fns_1.endOfDay)(new Date());
        // 1. Inpatient Payments
        const hmsPayments = yield prisma_1.prisma.hmsAdmissionPayment.aggregate({
            where: { createdAt: { gte: todayStart, lte: todayEnd } },
            _sum: { amount: true }
        });
        // 2. Outpatient Payments
        const outpatientPayments = yield prisma_1.prisma.paymentReceipt.aggregate({
            where: { createdAt: { gte: todayStart, lte: todayEnd } },
            _sum: { amount: true }
        });
        // 3. Category Breakdown (Inpatient)
        const chargesByCategory = yield prisma_1.prisma.hmsExtraCharge.groupBy({
            by: ['category'],
            where: { createdAt: { gte: todayStart, lte: todayEnd } },
            _sum: { amount: true }
        });
        return res.status(200).json({
            date: todayStart,
            totalRevenue: Number(hmsPayments._sum.amount || 0) + Number(outpatientPayments._sum.amount || 0),
            inpatientRevenue: Number(hmsPayments._sum.amount || 0),
            outpatientRevenue: Number(outpatientPayments._sum.amount || 0),
            inpatientBreakdown: chargesByCategory.map(c => ({
                category: c.category,
                amount: Number(c._sum.amount || 0)
            }))
        });
    }
    catch (error) {
        console.error('Error fetching daily revenue summary:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
exports.getDailyRevenueSummary = getDailyRevenueSummary;
