import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

// Load environment variables from the backend root
dotenv.config({ path: path.join(__dirname, '../../.env') });

const backupDir = path.join(__dirname, '../../backups');

export const performBackup = () => {
    return new Promise<void>((resolve, reject) => {
        // Ensure backup directory exists
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
        }

        const date = new Date();
        const timestamp = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}_${date.getHours().toString().padStart(2, '0')}-${date.getMinutes().toString().padStart(2, '0')}-${date.getSeconds().toString().padStart(2, '0')}`;
        const filename = `backup-${timestamp}.sql`;
        const filepath = path.join(backupDir, filename).replace(/\\/g, '/');

        const dbUrl = process.env.DATABASE_URL;

        if (!dbUrl) {
            console.error('[Backup] DATABASE_URL is not set in environment variables.');
            return reject(new Error('DATABASE_URL is not set'));
        }

        console.log(`[Backup] Starting backup to ${filepath}...`);

        // Common search paths for pg_dump on Windows
        const pgDumpPaths = [
            'pg_dump', // If in PATH
            'C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe',
            'C:\\Program Files\\PostgreSQL\\18\\pgAdmin 4\\runtime\\pg_dump.exe',
            'C:\\Program Files\\PostgreSQL\\17\\bin\\pg_dump.exe',
            'C:\\Program Files\\PostgreSQL\\16\\bin\\pg_dump.exe',
        ];

        let success = false;
        let lastError: any = null;

        const tryDump = async (dumpCmd: string) => {
            return new Promise<void>((resolve, reject) => {
                // Windows cmd.exe quirk: if there are multiple quotes, the whole command needs to be wrapped in quotes
                const quotedCmd = dumpCmd.includes(' ') ? `"${dumpCmd}"` : dumpCmd;
                const command = `""${quotedCmd}" "${dbUrl}" -F p -f "${filepath}""`;

                console.log(`[Backup] Executing: ${command}`);

                exec(command, (error, stdout, stderr) => {
                    if (error) {
                        console.error(`[Backup] Command failed: ${error.message}`);
                        if (stderr) console.error(`[Backup] stderr: ${stderr}`);
                        reject(error);
                    } else {
                        if (stderr && !stderr.includes('pg_dump:')) {
                            console.log(`[Backup] Notice/Warning: ${stderr}`);
                        }
                        resolve();
                    }
                });
            });
        };

        const runBackup = async () => {
            for (const cmd of pgDumpPaths) {
                try {
                    console.log(`[Backup] Attempting backup with: ${cmd}`);
                    await tryDump(cmd);
                    success = true;
                    console.log(`[Backup] Backup completed successfully using ${cmd}`);
                    break;
                } catch (err: any) {
                    lastError = err;
                    console.error(`[Backup] Failed with ${cmd}: ${err.message}`);
                }
            }

            if (success) {
                resolve();
            } else {
                console.error(`[Backup] Error: Could not execute pg_dump.`);
                reject(lastError);
            }
        };

        runBackup();
    });
};

// Allow running the script directly
if (require.main === module) {
    performBackup().then(() => {
        process.exit(0);
    }).catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
