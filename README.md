# SSMS: Smart Hospital & Clinic Management System (Enterprise Edition)

SSMS is a modern, enterprise-ready, and highly secure **Hospital Management System (HMS)** and **Clinic Booking Engine**. Architected with strict financial compliance, granular access controls, and multi-language support (English & Arabic with RTL), this system is ready to be white-labeled, sold, or deployed at clinics, medical centers, and full-scale hospitals.

---

## 🚀 Architectural & Technological Highlights

The system is designed with a high-performance **Monorepo-style** split, ensuring modular scalability, ease of deployment, and clean separation of concerns.

*   **Backend (Type-Safe API)**: Built on **Node.js** and **Express** using **TypeScript** for robust compile-time checking. Powered by **Prisma ORM** for type-safe database queries.
*   **Frontend (Premium SPA)**: Developed using **React** with **Vite** for lightning-fast bundling. Styled using **Tailwind CSS** with a modern, harmonious palette (Slate/Blue/Emerald) and dynamic UI feedback.
*   **Database**: High-performance **PostgreSQL** with transactional integrity (ACID) to manage complex booking concurrency and financial ledgers.
*   **State Management**: Optimized server-state caching via **TanStack Query (v5)** and client-state management using lightweight **Zustand**.
*   **Localization (i18n)**: Out-of-the-box dual-language support (**English** & **Arabic**) utilizing `react-i18next` with automatic RTL layout switching and localized formatting (dates, currency, labels).
*   **Security & Compliance**:
    *   **JWT Authentication** stored in secure, **HttpOnly, Secure, SameSite** cookies to protect against XSS and CSRF attacks.
    *   **Zod Schemas** for absolute schema validation of all API payloads.
    *   **Helmet Headers & Express-Rate-Limit** for network protection.
    *   **Prisma Parameterized Queries** ensuring built-in protection against SQL injections.
    *   **Immutable Financial Ledgers** preventing unauthorized alterations of historical transactions.

---

## 📦 Core Modules & Features

### 1. Granular Role-Based Access Control (RBAC)
Administrators can fine-tune what users can see and do using a highly customizable matrix:
*   **6 Predefined Roles**: Administrator, Receptionist, Accountant, Manager, Reviewer, and Doctor.
*   **Component-Level Permissions**: Access to individual modules (Dashboard, Bed Map, Inventory, Surgery Financials, etc.) is controlled by granular permissions: `canView`, `canAdd`, `canEdit`, and `canDelete`.
*   **Immutable Audit Logs**: Every critical action (login, billing, admission, bed status change) creates an unalterable audit trail recording who performed the action and when.

### 2. Outpatient Appointment & Clinic Engine
Full lifecycle tracking of clinic patient visits with support for special clinical financial rules:
*   **Appointment Lifecycle States**: `SCHEDULED` (booked), `CONFIRMED` (arrived/paid), `COMPLETED` (service rendered), and `CANCELLED` (aborted).
*   **Auto-Invoicing**: Booking an appointment instantly generates the invoice structure.
*   **Custom Clinic Financial Modes**:
    *   *Standard Clinics*: Fixed fee or percentage commission per doctor/service.
    *   *Emergency (طوارئ)*: Commissions are applied only to medical services (supplies/consumables are automatically excluded).
    *   *Dental (أسنان)*: Commissions are tied directly to the **Paid Amount**, meaning partial payments yield proportional commissions.

### 3. Inpatient Admission & Bed Management
A complete module to handle long-stay patients, room bookings, and occupancy tracking:
*   **Interactive Bed Map**: A physical visual grid of hospital wards (ICU, Wards, Nursery) displaying live status: `AVAILABLE`, `OCCUPIED`, or `NEEDS_CLEANING`.
*   **Automated Document Coding**: Automatically generates unique MRNs (`P-XXXXX`) and annual Admission Numbers (`ADM-YYYY-XXXX`).
*   **Flexible Billing Modes**: Supports cash payments, corporate billing, or insurance coverage with automatic insurance copay/deductible calculation and overrides.

### 4. Surgery Management & "The Golden Formula"
A dedicated workflow for advanced operations and surgical team compensation:
*   **Surgery Teams**: Dynamically assign roles (Primary Surgeon, Anesthesiologist, Assistants) and customize their individual revenue splits.
*   **The Golden Formula**: The system auto-calculates splits using the standard hospital rule (e.g., Hospital 10% First) off the base package before dividing the remainder among the team.
*   **Visiting Doctors**: Seamlessly register external doctors performing surgeries and link them to internal administrative representatives for payment routing.

### 5. Financials, Billing, & Shift Handover
Built on institutional financial practices to guarantee error-free bookkeeping:
*   **Financial Immutability**: No editing or deleting invoice lines. Errors are corrected via standard void/refund mechanisms (`isVoided`, `voided_at`, `void_reason`) keeping the history completely transparent.
*   **Price Snapshots**: Catalog changes do not break historical records; service prices are screenshotted directly into the charge record.
*   **Shift Handover System**: A secure cashier reconciliation pipeline. Receptionists log their opening balances, record card/cash/insurance collections, and submit a "Crate" handover. Accountants verify and reconcile the cash drawer before closing and locking the shift.

### 6. Enterprise Printing & Reports
Professional, localized printable documents with high auditability:
*   **A4 PDF Layouts**: Pre-styled headers (Hospital name, Logo), footers (printed by user, timestamp, page numbers) for settlements, statements, and audits.
*   **A6 Thermal Receipts**: Custom thermal print layouts for swift cashier receipts and clinic entrance tickets.
*   **Revenue Reports**:
    *   *Doctor Revenue Reports*: Detailed monthly/date-range reports tracking earnings per service.
    *   *Surgeon Settlement Reports*: Clear statement summaries showing surgery type, patient name, role, and net surgeon payout.
    *   *Receptionist Collection Audits*: Tracking cashier daily intake by category.

### 7. Inventory & Consumables Tracking
*   **Consumables Catalog**: Manage prices, categories, and stock counts of medical equipment and medicines.
*   **Deductions**: Automatically subtract inventory stock when services are billed (e.g., surgical package consumables).

---

## 🗄️ Database Architecture

Below is a simplified schema highlight showcasing the relational efficiency and performance indices for fast queries:

```mermaid
erDiagram
    users ||--o{ appointments : "creates"
    users ||--o{ hms_extra_charges : "charges"
    clinics ||--|{ doctors : "has"
    clinics ||--|{ services : "offers"
    doctors ||--o{ schedules : "follows"
    doctors ||--o{ appointments : "performs"
    services ||--o{ appointments : "booked_for"
    appointments }|--|| clinics : "at"
    hms_admissions ||--o{ hms_extra_charges : "incurs"
    hms_extra_charges }|--|| doctors : "performed_by"
    hms_extra_charges }|--|| hms_services : "references"
```

*Key performance indexes are pre-configured on `(doctor_id, start_time)` and `(clinic_id, start_time)` to support ultra-fast calendar scheduling searches.*

---

## ⚙️ How to Run & Deploy

### Prerequisites
*   Node.js (v18 or higher)
*   Docker & Docker Compose (for PostgreSQL containerization)
*   npm or yarn

### Configuration
1.  **Backend Environment**:
    Create `backend/.env`:
    ```env
    DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hms?schema=public"
    JWT_SECRET="your_secure_jwt_secret_key"
    PORT=5000
    ```
2.  **Frontend Environment**:
    Create `frontend/.env`:
    ```env
    VITE_API_URL="http://localhost:5000"
    ```

### Quick Run (Development)
1.  **Spin up the Database**:
    ```bash
    docker-compose up -d
    ```
2.  **Install Dependencies**:
    ```bash
    # In /backend
    npm install
    # In /frontend
    npm install
    ```
3.  **Run Database Migrations & Seeds**:
    ```bash
    # In /backend
    npx prisma migrate dev
    node create-test-data.js # Optional: generates realistic clinical data
    ```
4.  **Start Services**:
    ```bash
    # In /backend
    npm run dev
    
    # In /frontend
    npm run dev
    ```

---

## 💎 Commercial Value Proposition
*   **White-Label Ready**: Easily swap colors, logos, and medical terminology (e.g., translating names via `i18n.ts`).
*   **Granular Billing Control**: Ideal for healthcare markets that mix insurance, cash payments, and doctor commissions.
*   **Interactive Manual Included**: The frontend includes a comprehensive user manual, reducing customer onboarding and support costs.
