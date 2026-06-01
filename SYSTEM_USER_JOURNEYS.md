# SSMS User Journeys & Component Definitions

This document outlines the primary user journeys within the SSMS (Hospital Management System) based on their assigned roles, and provides a detailed definition of each system component.

---

## 👥 System Roles

The system operates on Role-Based Access Control (RBAC). The foundational roles define the baseline access, while component-level permissions (View, Add, Edit, Delete) allow for granular customization by Administrators.

1.  **Administrator (`ADMINISTRATOR`)**: Has comprehensive access to all system modules, configurations, logs, and user management.
2.  **Receptionist (`RECEPTIONIST`)**: Primarily interacts with patients. Focuses on booking appointments, admissions, basic payments (copays/deposits), and managing the front desk workflow.
3.  **Accountant (`ACCOUNTANT`)**: Handles all financial aspects. Focuses on installments, surgery financials, settlements, closing shifts, and generating financial reports.
4.  **Manager (`MANAGER`)**: Oversees operations. Has broad view access to most modules, including inventory, bed maps, and high-level reports, but may not have direct transaction-entry access.
5.  **Reviewer (`REVIEWER`)**: Typically an auditing role. Has read-only access to historical data, logs, and reports for compliance and auditing purposes.
6.  **Doctor (`DOCTOR`)**: Clinical role. Focuses on viewing their own appointments and potentially adding clinical notes to admissions.

---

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
    *   **Clinics / Doctors / External Parties** (Manages the master data catalogs).
    *   **Audit Logs** (Investigates suspicious activities or user errors).
    *   **Settings** (Configures global system parameters).

---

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
