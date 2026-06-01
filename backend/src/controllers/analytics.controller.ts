import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { startOfDay, endOfDay } from 'date-fns';

export const getClinicCapacity = async (req: Request, res: Response) => {
    try {
        const todayStart = startOfDay(new Date());
        const todayEnd = endOfDay(new Date());

        const clinics = await prisma.clinic.findMany({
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
            if (loadPercentage >= 90) status = 'CRITICAL';
            else if (loadPercentage >= 75) status = 'NEAR_CAPACITY';
            else if (loadPercentage <= 30) status = 'LOW';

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
    } catch (error) {
        console.error('Error fetching clinic capacity:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export const getDailyRevenueSummary = async (req: Request, res: Response) => {
    try {
        const todayStart = startOfDay(new Date());
        const todayEnd = endOfDay(new Date());

        // 1. Inpatient Payments
        const hmsPayments = await prisma.hmsAdmissionPayment.aggregate({
            where: { createdAt: { gte: todayStart, lte: todayEnd } },
            _sum: { amount: true }
        });

        // 2. Outpatient Payments
        const outpatientPayments = await prisma.paymentReceipt.aggregate({
            where: { createdAt: { gte: todayStart, lte: todayEnd } },
            _sum: { amount: true }
        });

        // 3. Category Breakdown (Inpatient)
        const chargesByCategory = await prisma.hmsExtraCharge.groupBy({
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
    } catch (error) {
        console.error('Error fetching daily revenue summary:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
