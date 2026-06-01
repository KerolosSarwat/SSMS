import express from 'express';
import cors from 'cors';
import path from 'path';
import { auditRequest } from './middleware/audit';
import dotenv from 'dotenv';
import { initCronJobs } from './cronJobs';
import os from 'os';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

process.on('exit', (code) => {
  console.log('Process exit event with code: ', code);
  console.trace('Trace of process exit');
});

process.on('SIGTERM', () => console.log('SIGTERM received'));
process.on('SIGINT', () => console.log('SIGINT received'));

app.use(cors());
app.use(express.json());
app.use(auditRequest);

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use((req, res, next) => {
  console.log(`[debug] Incoming request: ${req.method} ${req.url}`);
  next();
});

app.get('/', (req, res) => {
  res.send('SSHospital API is running');
});

import appointmentRoutes from './routes/appointment.routes';
import patientRoutes from './routes/patient.routes';
import invoiceRoutes from './routes/invoice.routes';
import auditRoutes from './routes/audit.routes';
import authRoutes from './routes/auth.routes';
import bookingRoutes from './routes/booking.routes';
import reportRoutes from './routes/report.routes';
import adminRoutes from './routes/admin.routes';
import externalPartyRoutes from './routes/externalParty.routes';
import scheduleRoutes from './routes/schedule.routes';
import settingsRoutes from './routes/settings.routes';
import userRoutes from './routes/user.routes';
import hmsRoutes from './routes/hms.routes';

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/external-parties', externalPartyRoutes);
app.use('/booking', bookingRoutes);
app.use('/appointments', appointmentRoutes);
app.use('/patients', patientRoutes);
app.use('/invoices', invoiceRoutes);
app.use('/audit-logs', auditRoutes);
app.use('/reports', reportRoutes);
app.use('/admin', adminRoutes);
app.use('/schedules', scheduleRoutes);
app.use('/settings', settingsRoutes);
app.use('/hms', hmsRoutes);

// Initialize background tasks (e.g. database backups)
initCronJobs();

function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const ips: string[] = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]!) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
}

app.listen(Number(port), '0.0.0.0', () => {
  const ips = getLocalIPs();
  console.log(`[server]: Server is running at:`);
  console.log(`  - Local:   http://localhost:${port}`);
  ips.forEach(ip => {
    console.log(`  - Network: http://${ip}:${port}`);
  });
});
