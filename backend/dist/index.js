"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const audit_1 = require("./middleware/audit");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const port = process.env.PORT || 3000;
process.on('exit', (code) => {
    console.log('Process exit event with code: ', code);
    console.trace('Trace of process exit');
});
process.on('SIGTERM', () => console.log('SIGTERM received'));
process.on('SIGINT', () => console.log('SIGINT received'));
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(audit_1.auditRequest);
// Serve static uploads
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../uploads')));
app.use((req, res, next) => {
    console.log(`[debug] Incoming request: ${req.method} ${req.url}`);
    next();
});
app.get('/', (req, res) => {
    res.send('SSHospital API is running');
});
const appointment_routes_1 = __importDefault(require("./routes/appointment.routes"));
const patient_routes_1 = __importDefault(require("./routes/patient.routes"));
const invoice_routes_1 = __importDefault(require("./routes/invoice.routes"));
const audit_routes_1 = __importDefault(require("./routes/audit.routes"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const booking_routes_1 = __importDefault(require("./routes/booking.routes"));
const report_routes_1 = __importDefault(require("./routes/report.routes"));
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
const externalParty_routes_1 = __importDefault(require("./routes/externalParty.routes"));
const schedule_routes_1 = __importDefault(require("./routes/schedule.routes"));
const settings_routes_1 = __importDefault(require("./routes/settings.routes"));
app.use('/auth', auth_routes_1.default);
app.use('/external-parties', externalParty_routes_1.default);
app.use('/booking', booking_routes_1.default);
app.use('/appointments', appointment_routes_1.default);
app.use('/patients', patient_routes_1.default);
app.use('/invoices', invoice_routes_1.default);
app.use('/audit-logs', audit_routes_1.default);
app.use('/reports', report_routes_1.default);
app.use('/admin', admin_routes_1.default);
app.use('/schedules', schedule_routes_1.default);
app.use('/settings', settings_routes_1.default);
app.listen(port, () => {
    console.log(`[server]: Server is running at http://localhost:${port}`);
});
