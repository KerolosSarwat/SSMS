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

    console.log('[Cron] Cron jobs scheduled.');
};
