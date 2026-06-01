# SSMS Project Development Blueprint

This document serves as the definitive technical reference for developers adding new features or enhancements to the SSMS (Hospital Management System) project.

## 🏗️ Architecture Overview

The project is split into a **Monorepo-style** structure with a clear separation between Backend and Frontend.

### Backend (Node.js + Express + Prisma)
- **Primary Goal**: Provide a type-safe, transactional API layer.
- **Key Folders**:
    - `src/controllers/`: Business logic and request handling.
    - `src/routes/`: API endpoint definitions and middleware binding.
    - `src/services/`: Reusable logic (e.g., billing formulas).
    - `prisma/schema.prisma`: Single source of truth for the database.

### Frontend (React + Vite + TanStack Query)
- **Primary Goal**: High-performance, premium UI/UX.
- **Key Folders**:
    - `src/pages/`: Main view components (routed).
    - `src/components/`: Reusable UI elements (Shadcn/UI).
    - `src/services/`: API client wrappers (Axios).
    - `src/contexts/`: Shared global state (Auth, etc.).

---

## 🛠️ Feature Implementation Workflow

Follow these steps when implementing any new feature:

### Step 1: Database Schema Update
- Add or modify models in `backend/prisma/schema.prisma`.
- Always use `@map` for snake_case database columns and `@default(now())` for timestamps.
- Run migrations: `npx prisma migrate dev --name feature_name`.

### Step 2: Backend Controller & Route
1.  **Controller**: Create a new controller in `backend/src/controllers/`.
    - Use `zod` for request body validation.
    - Use `prisma.$transaction` for any multi-step database updates.
    - **Financials**: Always use `Decimal` from `@prisma/client/runtime/library` for currency.
2.  **Route**: Register the controller in `backend/src/routes/hms.routes.ts` or similar.
    - Apply `authenticate` and `checkPermission` middleware.

### Step 3: Frontend Service & Page
1.  **Service**: Add the API caller in `frontend/src/services/hmsService.ts`.
2.  **Page**: Create the component in `frontend/src/pages/`.
    - Use `useQuery` for fetching and `useMutation` for actions.
    - Follow the **Standard UI Layout**:
        ```tsx
        <div className="max-w-6xl mx-auto space-y-6">
            <h1 className="text-2xl font-black">Title</h1>
            <Card>...</Card>
        </div>
        ```
3.  **Routing**: Add the route in `frontend/src/App.tsx`.
    - Use `lazy()` and `Suspense` for all main pages.
    - Wrap in `PrivateRoute` with the appropriate `component` permission name.

### Step 4: Access Control (RBAC) Integration
- Register the new `component` name in `backend/src/controllers/user.controller.ts` within the `getSystemComponents` function.
- Add the navigation link in `frontend/src/Layout.tsx`.

---

## 🔐 Role-Based Access Control (RBAC)

The system uses a granular permissions model (**View**, **Add**, **Edit**, **Delete**).

### Registering a New Component
1.  **Backend**: Add entry to `user.controller.ts`:
    ```typescript
    { id: 'NEW_FEATURE', label: 'New Feature' }
    ```
2.  **Frontend**: Protect route in `App.tsx`:
    ```tsx
    <Route path="..." element={
        <PrivateRoute component="NEW_FEATURE" action="canView">
            <NewPage />
        </PrivateRoute>
    } />
    ```

---

## 💰 Financial Integrity Rules

Crucial for accuracy and auditability:
1.  **Immutability**: Never use `update` for transaction records. Always `void` (add `isVoided` column) and create a new record.
2.  **Snapshots**: When recording a charge, copy the price from the `Service` catalog into the `ExtraCharge` record. Never rely on current catalog prices for past charges.
3.  **The Golden Formula**: All hospital revenue follows the "Hospital 10% First" rule unless explicitly overridden.

---

## 🖨️ Printing & Reporting Standards

To ensure a unified, professional appearance across all printable documents (invoices, audits, statements, financial reports):
- **Universal Layout Component:** Wrap all A4 printable views in `<PrintableLayout>`. This component automatically manages headers (Hospital Name, Logo, Title) and footers (Timestamp, Printed By, Page Numbers) with proper print-specific CSS rules.
- **Header Structure:** Use the `title` prop for the main report name and `subtitle` (which accepts React Nodes) for secondary information like selected dates or patient details.
- **Localization**: Every printed element (headers, labels, date formats) must be fully localized using `react-i18next`. Use `toLocaleDateString()` with the current `i18n.language`.
- **Surgeon Settlement Standards**: These reports must provide a high-level summary of Date, Patient, Role, Surgery Type, and Surgeon Net. Excessive details like base prices or consumables should be reserved for individual receipts, while the "Statement" focus is on final distributions.
- **Printed By:** Always pass the current user's username to the `printedBy` prop for accountability.
- **Exception (A6 Tickets):** Do not apply `PrintableLayout` to small-format thermal prints like `<PrintableTicket>`. These require custom `@page` sizes (e.g., 105mm 148mm) and highly condensed custom CSS.

---

## 🎨 Design & Aesthetic Standards

- **Premium Look**: Use `tailwind-merge` (`cn`) for styling. Avoid basic colors; use the Slate/Blue/Emerald palette.
- **Icons**: Exclusively use `lucide-react`.
- **Feedback**: Use `sonner` for toast notifications (`toast.success`, `toast.error`).
- **Typography**: Use font weights `font-black` for headers and `font-medium` for body text.

---

## 🌐 Localization (i18n)

- All user-facing strings must use `t('key')`.
- Add English keys in `frontend/src/i18n.ts` (or standard locale file).
- Use `t('key', { defaultValue: 'English String' })` during development for speed.

---

## ✅ Verification Checklist

Before considering a feature "Done":
- [ ] **Linting**: No unused imports or variables (run `npm run lint`).
- [ ] **Build**: Frontend and Backend must build without errors (`npm run build`).
- [ ] **RBAC**: Does a user *without* permission get blocked?
- [ ] **Mobile**: Does it look good on a phone (Responsive design)?
- [ ] **i18n**: Is the Arabic translation added?

---

# SSMS User Journeys & Component Definitions

This section outlines the primary user journeys within the SSMS (Hospital Management System) based on their assigned roles, and provides a detailed definition of each system component.

## 👥 System Roles

The system operates on Role-Based Access Control (RBAC). The foundational roles define the baseline access, while component-level permissions (View, Add, Edit, Delete) allow for granular customization by Administrators.

1.  **Administrator (`ADMINISTRATOR`)**: Has comprehensive access to all system modules, configurations, logs, and user management.
2.  **Receptionist (`RECEPTIONIST`)**: Primarily interacts with patients. Focuses on booking appointments, admissions, basic payments (copays/deposits), and managing the front desk workflow.
3.  **Accountant (`ACCOUNTANT`)**: Handles all financial aspects. Focuses on installments, surgery financials, settlements, closing shifts, and generating financial reports.
4.  **Manager (`MANAGER`)**: Oversees operations. Has broad view access to most modules, including inventory, bed maps, and high-level reports, but may not have direct transaction-entry access.
5.  **Reviewer (`REVIEWER`)**: Typically an auditing role. Has read-only access to historical data, logs, and reports for compliance and auditing purposes.
6.  **Doctor (`DOCTOR`)**: Clinical role. Focuses on viewing their own appointments and potentially adding clinical notes to admissions.

## 🗺️ User Journeys

### 1. The Receptionist Journey (Patient Intake)
*   **Goal**: Ensure smooth patient arrival, booking, and initial payments.
*   **Key Path**:
    *   **Dashboard** `->` **Book Appointment** (Creates a clinic reservation).
    *   **Dashboard** `->` **Quick Payment** (Collects a fast copay or examination fee).
    *   **HMS Admission** (If the patient needs surgery or ward stay, enters demographics and takes initial deposit).
    *   **Shift Handover** (At the end of the day, hands over their cash drawer to the accountant or next shift).

### 2. The Accountant Journey (Financial Management)
*   **Goal**: Maintain financial accuracy, process complex payments, and distribute revenue.
*   **Key Path**:
    *   **Quick Payment / Installments** (Processes ongoing patient payments or handles installment plans).
    *   **Surgery Financials** (After a surgery, defines the exact Golden Formula split between the hospital and the surgical team).
    *   **Shift Handover** (Reviews and closes out daily cash drawers from receptionists).
    *   **Reports** (Generates Doctor Revenue or Surgeon Settlement reports at month-end to process payroll/commissions).

### 3. The Medical Admin / Manager Journey (Operations)
*   **Goal**: Ensure the hospital's logistics and inventory are functioning correctly.
*   **Key Path**:
    *   **Bed Map** (Checks current occupancy in Wards and ICU).
    *   **Inventory** (Monitors consumable stock levels, triggers reorders).
    *   **Surgery Packages / Services** (Updates pricing catalogs and package inclusions).
    *   **Performance Reports** (Reviews overall clinic utilization and hospital revenue).

### 4. The Administrator Journey (System Configuration)
*   **Goal**: Maintain system security, user access, and foundational data.
*   **Key Path**:
    *   **Users** (Creates new accounts, resets passwords, and fine-tunes RBAC permissions for specific components).
    *   **Audit Logs** (Investigates suspicious activities or user errors).
    *   **Settings** (Configures global system parameters).

## 🧩 Component Functions

Below is the definition of each configurable component in the system. These match the RBAC permission keys.

### Core Operations
*   **`DASHBOARD`**: The main landing page showing daily summaries and quick actions.
*   **`BOOK_APPOINTMENT`**: Interface for searching doctors, viewing schedules, and booking new patient appointments.
*   **`INSTALLMENTS`**: Management of patient payment plans over time.
*   **`APPOINTMENTS`**: The daily list/calendar of all scheduled patient visits for clinics.

### HMS (Hospital Management) Core
*   **`HMS_ADMISSION`**: The form to admit a patient for Surgery, Ward (Internal Medicine), or Nursery.
*   **`HMS_BED_MAP`**: A visual representation of all hospital beds, showing Occupied vs. Available status.
*   **`HMS_ADMISSIONS_HISTORY`**: A searchable log of all past and current admissions with their statuses (Active, Discharged).
*   **`HMS_SURGERY_PACKAGES`**: Management of predefined surgery bundles (e.g., "Appendectomy Package") and their base prices.
*   **`HMS_INVENTORY`**: Tracking of medical consumables and stock levels.
*   **`HMS_ROOMS`**: Configuration of physical hospital wards and rooms.

### Financials
*   **`SURGERY_FINANCIALS`**: Dedicated module to split surgical revenue between the hospital and the performing team (Surgeons, Anesthesiologists, etc.).
*   **`HMS_QUICK_PAYMENT`**: Fast interface for collecting one-off payments from patients not associated with a complex admission.
*   **`HMS_SHIFTS`**: "Shift Handover" module where users open, close, and reconcile their cash drawers.
*   **`RESERVATIONS`**: A simplified bulk-entry form for extremely fast patient intake (often used in high-volume clinics).

### Reports
*   **`HMS_REPORTS`**: General hospital operational reports (e.g., daily admissions, occupancy rates).
*   **`HMS_DOCTOR_REVENUE_REPORT`**: Aggregated report showing total revenue generated by each doctor across all services.
*   **`HMS_SURGEON_REPORT`**: Specific settlement report for surgeons detailing their exact share from operations.
*   **`REPORTS`**: Legacy or generalized clinic reporting.

### Management & Configuration
*   **`DOCTORS`**: CRUD management of doctor profiles.
*   **`CLINICS`**: CRUD management of clinics/departments.
*   **`EXTERNAL_PARTIES`**: Management of Insurance companies or corporate partners that cover patient bills.
*   **`HMS_SERVICES`**: The master catalog of all billable line items (e.g., "X-Ray", "Lab Test", "Nightly Stay") and their prices.
*   **`HMS_SURGERY_ROLES`**: Configuration of the roles available in a surgical team (e.g., "Primary Surgeon", "Assistant") and their default share percentages.

### System
*   **`USERS`**: User account creation, role assignment, and granular permission editing.
*   **`AUDIT_LOGS`**: System-generated immutable logs tracking all user actions (who did what, when).
*   **`SETTINGS`**: Global hospital settings (e.g., currency, tax rates).
*   **`MANUAL`**: Access to the user manual and documentation.
