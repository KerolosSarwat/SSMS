import cron from 'node-cron';
import { performBackup } from './utils/backup';

export const initCronJobs = () => {
    console.log('[Cron] Initializing cron jobs...');

    // Run daily at 02:00 AM
    cron.schedule('0 2 * * *', async () => {
        console.log('[Cron] Triggering daily database backup...');
        try {
            await performBackup();
            console.log('[Cron] Daily backup finished successfully.');
        } catch (error) {
            console.error('[Cron] Daily backup failed:', error);
        }
    });

    // Run daily at 12:00 PM for HMS Ward/Nursery billing
    cron.schedule('0 12 * * *', async () => {
        try {
            console.log('[Cron] Running Daily Room Billing...');
            const { prisma } = await import('./lib/prisma');
            const activeAdmissions = await prisma.hmsAdmission.findMany({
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
                if (!admission.nightlyRate && !admission.medicalSupervisionRate) continue;

                // Calculate nights passed (24h blocks check at noon)
                const nightsSinceAdmission = Math.floor(
                    (now.getTime() - admission.admittedAt.getTime()) / (24 * 60 * 60 * 1000)
                );

                await prisma.$transaction(async (tx) => {
                    let admissionBilled = false;

                    // 1. Nightly Rate Logic
                    if (admission.nightlyRate) {
                        const existingNightCharges = await tx.hmsExtraCharge.count({
                            where: {
                                admissionId: admission.id,
                                description: 'Automatic Nightly Room Charge'
                            }
                        });

                        if (nightsSinceAdmission > existingNightCharges) {
                            const nightsToBill = nightsSinceAdmission - existingNightCharges;

                            await tx.hmsExtraCharge.create({
                                data: {
                                    admissionId: admission.id,
                                    description: 'Automatic Nightly Room Charge',
                                    amount: admission.nightlyRate!,
                                    quantity: nightsToBill,
                                    isAutomatic: true
                                }
                            });

                            await tx.hmsAdmission.update({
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
                        const existingSupervisionCharges = await tx.hmsExtraCharge.count({
                            where: {
                                admissionId: admission.id,
                                description: 'Automatic Medical Supervision Charge'
                            }
                        });

                        if (nightsSinceAdmission > existingSupervisionCharges) {
                            const nightsToBill = nightsSinceAdmission - existingSupervisionCharges;

                            await tx.hmsExtraCharge.create({
                                data: {
                                    admissionId: admission.id,
                                    description: 'Automatic Medical Supervision Charge',
                                    amount: admission.medicalSupervisionRate!,
                                    quantity: nightsToBill,
                                    isAutomatic: true
                                }
                            });

                            await tx.hmsAdmission.update({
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
                });
            }
            console.log(`[Cron] Daily room billing complete. Billed ${billedCount} admissions.`);
        } catch (error) {
            console.error('[Cron] Error running daily room billing:', error);
        }
    });

    console.log('[Cron] Cron jobs scheduled.');
};
