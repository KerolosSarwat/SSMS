# SSHospital System Architecture

## 1. Recommended Tech Stack

For a scalable, type-safe, and modern implementation:

*   **Backend**: **Node.js** with **Express** & **TypeScript**.
    *   *Why*: Excellent ecosystem, type safety prevents runtime errors, highly performant for I/O.
*   **Database**: **PostgreSQL**.
    *   *Why*: Robust, handles complex relationships and concurrency (ACID) better than NoSQL for booking systems.
*   **ORM**: **Prisma**.
    *   *Why*: Best-in-class TypeScript support, auto-generated migrations, and type-safe queries.
*   **Frontend**: **React** (via **Vite**) + **Tailwind CSS**.
    *   *Why*: Industry standard, fast development, high performance.
*   **State Management**: **TanStack Query** (Server state) + **Zustand** (Client state).
*   **Authentication**: **JWT** (JSON Web Tokens) with HttpOnly cookies.
*   **Validation**: **Zod**.

---

## 2. Database Schema

Here are the `CREATE TABLE` statements for the core entities.

```sql
-- 1. Roles & Users
CREATE TYPE "UserRole" AS ENUM ('RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER');

CREATE TABLE "users" (
  "id" SERIAL PRIMARY KEY,
  "username" TEXT NOT NULL UNIQUE,
  "password_hash" TEXT NOT NULL,
  "role" "UserRole" NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL
);

-- 2. Clinics
CREATE TABLE "clinics" (
  "id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "max_bookings_per_day" INTEGER NOT NULL DEFAULT 50,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Doctors
CREATE TABLE "doctors" (
  "id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "clinic_id" INTEGER NOT NULL REFERENCES "clinics"("id"),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Services
CREATE TABLE "services" (
  "id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "duration_mins" INTEGER NOT NULL DEFAULT 30,
  "price" DECIMAL(10,2) NOT NULL,
  "clinic_id" INTEGER NOT NULL REFERENCES "clinics"("id")
);

-- 5. Schedules (Weekly availability templates)
CREATE TABLE "schedules" (
  "id" SERIAL PRIMARY KEY,
  "doctor_id" INTEGER NOT NULL REFERENCES "doctors"("id"),
  "day_of_week" INTEGER NOT NULL, -- 0=Sunday, 1=Monday...
  "start_time" TIME NOT NULL,
  "end_time" TIME NOT NULL
);

-- 6. Appointments
CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED');

CREATE TABLE "appointments" (
  "id" SERIAL PRIMARY KEY,
  "patient_name" TEXT NOT NULL,
  "patient_pii" TEXT, -- Encrypted or separate table for real systems
  "doctor_id" INTEGER NOT NULL REFERENCES "doctors"("id"),
  "clinic_id" INTEGER NOT NULL REFERENCES "clinics"("id"),
  "service_id" INTEGER NOT NULL REFERENCES "services"("id"),
  "start_time" TIMESTAMP(3) NOT NULL,
  "end_time" TIMESTAMP(3) NOT NULL,
  "status" "AppointmentStatus" NOT NULL DEFAULT 'PENDING',
  "created_by_user_id" INTEGER REFERENCES "users"("id"),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX "idx_appointments_doctor_date" ON "appointments"("doctor_id", "start_time");
CREATE INDEX "idx_appointments_clinic_date" ON "appointments"("clinic_id", "start_time");
```

---

## 3. Implementation Phases

1.  **Foundation**: Initialize Repo, Setup TypeScript/Express, Configure ESLint/Prettier.
2.  **Data Layer**: Setup PostgreSQL (Docker), Initialize Prisma, Define Schema, Run Migrations.
3.  **Identity Access Management (IAM)**: Implement Registration, Login, JWT generation, and `authMiddleware`.
4.  **Core Resources**: CRUD APIs for Clinics, Services, Doctors.
5.  **Scheduling Engine**: Implement Doctor Schedules & Availability Logic.
6.  **Booking Engine**: Implement the `POST /appointments` endpoint with transactional integrity.
7.  **Frontend**: Setup React/Vite, build Dashboard layout, Implement Role-based Sidebar.

---

## 4. Critical Code Snippets

### Snippet 1: Appointment Booking API Endpoint
*Backend: Express + Prisma + Zod Transactional Logic*

```typescript
// src/controllers/appointment.controller.ts
import { Request, Response } from 'express';
import { prisma } from '../lib/prisma'; // Assumed Prisma Client instance
import { z } from 'zod';

const bookSchema = z.object({
  clinicId: z.number(),
  doctorId: z.number(),
  serviceId: z.number(),
  startTime: z.string().datetime(), // ISO 8601
  patientName: z.string()
});

export const createAppointment = async (req: Request, res: Response) => {
  try {
    const { clinicId, doctorId, serviceId, startTime, patientName } = bookSchema.parse(req.body);
    const start = new Date(startTime);
    
    // Fetch service duration to calculate end time
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) return res.status(404).json({ error: "Service not found" });
    
    const end = new Date(start.getTime() + service.duration_mins * 60000);

    // TRANSACTION: Ensure data integrity
    const result = await prisma.$transaction(async (tx) => {
      // 1. Check Clinic Max Bookings Rule
      const startOfDay = new Date(start); startOfDay.setHours(0,0,0,0);
      const endOfDay = new Date(start); endOfDay.setHours(23,59,59,999);
      
      const dailyCount = await tx.appointment.count({
        where: {
          clinic_id: clinicId,
          start_time: { gte: startOfDay, lte: endOfDay },
          status: { not: 'CANCELLED' }
        }
      });

      const clinic = await tx.clinic.findUniqueOrThrow({ where: { id: clinicId } });
      if (dailyCount >= clinic.max_bookings_per_day) {
        throw new Error("Clinic daily booking limit reached");
      }

      // 2. Check Doctor Availability (Overlaps)
      const collision = await tx.appointment.findFirst({
        where: {
          doctor_id: doctorId,
          status: { not: 'CANCELLED' },
          OR: [
             { start_time: { lt: end, gte: start } }, // Starts during this slot
             { end_time: { gt: start, lte: end } }    // Ends during this slot
          ]
        }
      });
      
      if (collision) {
        throw new Error("Doctor is already booked at this time");
      }

      // 3. Create Appointment
      return await tx.appointment.create({
        data: {
          clinic_id: clinicId,
          doctor_id: doctorId,
          service_id: serviceId,
          patient_name: patientName,
          start_time: start,
          end_time: end,
          status: 'CONFIRMED',
          created_by_user_id: req.user?.id // from auth middleware
        }
      });
    });

    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};
```

### Snippet 2: RBAC Middleware
*Intercepts requests to verify Role*

```typescript
// src/middleware/rbac.ts
import { Request, Response, NextFunction } from 'express';

// Extend Express Request to include user
declare module 'express' {
  interface Request {
    user?: { id: number; role: string };
  }
}

export const checkPermission = (requiredRole: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;
    
    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!requiredRole.includes(user.role)) {
      return res.status(403).json({ error: "Forbidden: Insufficient Permissions" });
    }

    next();
  };
};

// Usage Example in Routes:
// router.post('/appointments', authenticate, checkPermission(['RECEPTIONIST', 'ADMINISTRATOR']), createAppointment);
```

### Snippet 3: Database Query for Time Slots
*Prisma/SQL to find what's booked. The "Free Slot" calculation is usually done in application logic by subtracting booked slots from the schedule.*

```typescript
// Fetching Doctor's Booked Slots for a Date
const getDoctorSchedule = async (doctorId: number, date: Date) => {
  const startOfDay = new Date(date); startOfDay.setHours(0,0,0,0);
  const endOfDay = new Date(date); endOfDay.setHours(23,59,59,999);
  
  // 1. Get the template schedule (e.g., 9:00 - 17:00)
  const dayOfWeek = date.getDay();
  const workHours = await prisma.schedule.findFirst({
    where: { doctor_id: doctorId, day_of_week: dayOfWeek }
  });
  
  // 2. Get existing bookings
  const bookings = await prisma.appointment.findMany({
    where: {
      doctor_id: doctorId,
      start_time: { gte: startOfDay, lte: endOfDay },
      status: { not: 'CANCELLED' }
    },
    select: { start_time: true, end_time: true }
  });

  return { workHours, bookings };
};
// Use this data in frontend or service to compute [09:00, 09:30, ...] holes
```

### Snippet 4: User User Model
*Prisma Schema Definition*

```prisma
// schema.prisma

model User {
  id            Int      @id @default(autoincrement())
  username      String   @unique
  passwordHash  String   @map("password_hash") // Map to DB column snake_case
  role          UserRole
  
  createdAppointments Appointment[] // Relation
  
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  @@map("users") // Map model to table name
}

enum UserRole {
  RECEPTIONIST
  ACCOUNTANT
  ADMINISTRATOR
  REVIEWER
  MANAGER
}
```

---

## 5. Security Notes

1.  **Password Hashing**: NEVER store plain passwords. Use **bcrypt** or **argon2**.
    *   `const hash = await bcrypt.hash(password, 10);`
2.  **JWT Protection**: Store the JWT in **HttpOnly, Secure, SameSite** cookies to prevent XSS (Cross-Site Scripting) attacks from stealing the token.
3.  **API Security**:
    *   Use **Helmet** middleware to set security headers.
    *   Use **express-rate-limit** to prevent abuse.
    *   Validate ALL inputs (params, body) with **Zod** before processing. Note that type-safe DB queries (Prisma) prevent SQL Injection automatically.
