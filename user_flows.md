# Hospital Management System: User Flows

This document outlines the primary user flows for each component of the HMS, including roles, responsibilities, and system behavior.

---

## 🔐 1. Authentication & Role-Based Access
Ensures that users only access functionality appropriate for their role.

```mermaid
graph TD
    A[User Opens App] --> B{Logged In?}
    B -- No --> C[Login Page]
    C --> D[Enter Credentials]
    D --> E{Valid?}
    E -- Yes --> F[Dashboard]
    E -- No --> C
    B -- Yes --> F
    F --> G{Role?}
    G -- Administrator --> H[Full Access: Settings, Users, Analytics]
    G -- Receptionist --> I[Daily Operations: Booking, Patients, Shifts]
    G -- Accountant --> J[Financials: Payments, Surgeon Settlements, Handovers]
    G -- Doctor --> K[Clinical: Patient Schedule, Medical Records]
    G -- Manager --> L[High-level Reports & Operations]
```

---

## 🏥 2. Patient Management
The lifecycle of patient identification and records.

- **Automated Registration**: System can find or create patients based on phone number during admission.
- **MRN Generation**: Unique Medical Record Numbers (`P-XXXXX`) are assigned to new patients.
- **External Links**: Patients can be linked to insurance companies or corporate partners for centralized billing.

```mermaid
graph LR
    A[New Patient] --> B[Receptionist: Search by Phone/Name]
    B --> C{Found?}
    C -- No --> D[Auto-Create Profile]
    D --> E[Generate mRN: P-XXXXX]
    C -- Yes --> F[Update Profile / Link External Party]
    F --> G[Ready for Booking/Admission]
    E --> G
```

---

## 📅 3. Outpatient Appointment Lifecycle
Tracks a clinic visit from scheduling to completion.

- **Status: SCHEDULED**: Future booking. Not yet paid or checked in.
- **Status: CONFIRMED**: Patient has arrived/paid. Doctor expects them.
- **Status: COMPLETED**: Medical service rendered. Doctor marked visit closed.
- **Status: CANCELLED**: Aborted. Does not count towards revenue.

```mermaid
graph TD
    A[Patient Request] --> B[Select Clinic & Doctor]
    B --> C[Set Status: SCHEDULED]
    C --> D[Invoice Automatically Created]
    D --> E[Patient Arrives]
    E --> F[Payment / Insurance Verification]
    F --> G[Set Status: CONFIRMED]
    G --> H[Doctor Views in Schedule]
    H --> I[Doctor Performs Service]
    I --> J[Set Status: COMPLETED]
    J --> K[Revenue Recorded for Doctor & Clinic]
```

---

## 🛌 4. Inpatient Admission & Bed Management
Managing hospital stays and bed availability.

- **Admission Number**: Unique `ADM-YYYY-XXXX` format generated annually.
- **Bed Status**: `AVAILABLE` -> `OCCUPIED` (on admission) -> `NEEDS_CLEANING` (on discharge).
- **Billing Mode**: Supports `CASH` and `INSURANCE` with coverage overrides.

```mermaid
graph TD
    A[Admission Request] --> B[Check Bed Map]
    B --> C{Available Bed?}
    C -- No --> D[Waitlist / Select Another Room]
    C -- Yes --> E[Create HMS Admission]
    E --> F[Assign Room & Bed]
    F --> G[Initial Deposit/Payment Recorded]
    G --> H[Add Services/Charges during stay]
    H --> I[Discharge Process]
    I --> J[Final Settlement & Locking]
    J --> K[Set Bed to NEEDS_CLEANING]
```

---

## 🗡️ 5. Surgery Management
Dynamic roles and package-based billing using the "Golden Formula".

- **Golden Formula**: Total = Base Package + Consumables. Hospital share is deducted before calculating team portions.
- **Surgery Roles**: Dynamic team configuration (Surgeon, Anesthesiologist, Assistant) with specific percentage shares.
- **Visiting Doctors**: External surgeons can lead procedures and be linked to internal doctors for financial tracking.

```mermaid
graph TD
    A[Plan Surgery] --> B[Select Surgery Package]
    B --> C[Define Surgery Team]
    C --> D[Assign Roles & Percentage Shares]
    D --> E[Calculate Surgery Fee via Formula]
    E --> F[Generate Admission Record]
    F --> G[Post-Op: Record Outcome & Lock Financials]
```

---

## 💰 6. Financials & Billing Rules
Dynamic calculation based on clinic type and payment status.

### ⚡ Calculation Modes
- **General Clinics**: Fixed fee or Percentage per service.
- **Emergency (طوارئ)**: Commission applied only to **Medical** services (excludes supplies).
- **Dental (أسنان)**: Commission is proportional to the **Paid Amount** (Partial payments = Partial commission).

```mermaid
graph TD
    A[Service Rendered] --> B{Clinic Type?}
    B -- Standard --> C[Full Commission on Confirm/Complete]
    B -- Emergency --> D[Commission on Medical items only]
    B -- Dental --> E[Proportional Commission based on Payment]
    C & D & E --> F[Post to Doctor Ledger]
```

---

## 🔄 7. Shift Management
Closing the loop between reception collection and accounting.

- **Locking Mechanism**: Closing a shift ensures all payments collected are reconciled before they are handed over to accounting.
- **Handovers**: Receptionists hand over "Crates" (Cash/Card/Insurance totals) to Accountants.

```mermaid
graph LR
    A[Receptionist: Open Shift] --> B[Record Initial Balance]
    B --> C[Perform Daily Collections]
    C --> D[Handover Shift to Accountant]
    D --> E[Accountant Reviews Totals: Cash/Card/Insurance]
    E --> F[Accountant Closes Shift]
    F --> G[Revenue Locked for Reporting]
```

---

## 📊 8. Reporting & Analytics
Data-driven insights for different stakeholders.

- **Doctor Revenue Report**: Detailed breakdown of earnings per service for individual doctors.
- **Surgeon Settlement**: Bulk payment calculations for surgical teams.
- **Receptionist Report**: Auditing tool for shift collections.
- **Clinic Capacity**: Real-time bed occupancy and service triggers.
