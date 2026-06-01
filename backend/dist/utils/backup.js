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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.performBackup = void 0;
const child_process_1 = require("child_process");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables from the backend root
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../../.env') });
const backupDir = path_1.default.join(__dirname, '../../backups');
const performBackup = () => {
    return new Promise((resolve, reject) => {
        // Ensure backup directory exists
        if (!fs_1.default.existsSync(backupDir)) {
            fs_1.default.mkdirSync(backupDir, { recursive: true });
        }
        const date = new Date();
        const timestamp = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}_${date.getHours().toString().padStart(2, '0')}-${date.getMinutes().toString().padStart(2, '0')}-${date.getSeconds().toString().padStart(2, '0')}`;
        const filename = `backup-${timestamp}.sql`;
        const filepath = path_1.default.join(backupDir, filename).replace(/\\/g, '/');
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
        let lastError = null;
        const tryDump = (dumpCmd) => __awaiter(void 0, void 0, void 0, function* () {
            return new Promise((resolve, reject) => {
                // Windows cmd.exe quirk: if there are multiple quotes, the whole command needs to be wrapped in quotes
                const quotedCmd = dumpCmd.includes(' ') ? `"${dumpCmd}"` : dumpCmd;
                const command = `""${quotedCmd}" "${dbUrl}" -F p -f "${filepath}""`;
                console.log(`[Backup] Executing: ${command}`);
                (0, child_process_1.exec)(command, (error, stdout, stderr) => {
                    if (error) {
                        console.error(`[Backup] Command failed: ${error.message}`);
                        if (stderr)
                            console.error(`[Backup] stderr: ${stderr}`);
                        reject(error);
                    }
                    else {
                        if (stderr && !stderr.includes('pg_dump:')) {
                            console.log(`[Backup] Notice/Warning: ${stderr}`);
                        }
                        resolve();
                    }
                });
            });
        });
        const runBackup = () => __awaiter(void 0, void 0, void 0, function* () {
            for (const cmd of pgDumpPaths) {
                try {
                    console.log(`[Backup] Attempting backup with: ${cmd}`);
                    yield tryDump(cmd);
                    success = true;
                    console.log(`[Backup] Backup completed successfully using ${cmd}`);
                    break;
                }
                catch (err) {
                    lastError = err;
                    console.error(`[Backup] Failed with ${cmd}: ${err.message}`);
                }
            }
            if (success) {
                resolve();
            }
            else {
                console.error(`[Backup] Error: Could not execute pg_dump.`);
                reject(lastError);
            }
        });
        runBackup();
    });
};
exports.performBackup = performBackup;
// Allow running the script directly
if (require.main === module) {
    (0, exports.performBackup)().then(() => {
        process.exit(0);
    }).catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
