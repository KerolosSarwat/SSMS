# Hospital Management System - Service Recording & Doctor Revenue Design

## 1. Database Schema Enhancement

The current schema already provides an excellent foundation. Here are the key enhancements needed:

### 1.1 Core Tables Analysis

**Existing Strengths:**
- `HmsAdmission` - Comprehensive admission tracking
- `HmsExtraCharge` - Transaction-based charge recording with performer tracking
- `HmsService` - Predefined service catalog
- `HmsServiceDoctorRule` - Doctor revenue percentage rules
- `Doctor` - Doctor profiles with revenue settings

**Key Features Already Implemented:**
- ✅ Transaction-based charging (`HmsExtraCharge`)
- ✅ Performer doctor tracking (`performer_doctor_id`)
- ✅ Price snapshot at time of transaction (`amount`)
- ✅ Doctor revenue rules (`HmsServiceDoctorRule`)
- ✅ Financial immutability (void/refund support)
- ✅ Multiple performers per admission
- ✅ Separation of billing and medical records

### 1.2 Enhanced Schema Design

```sql
-- Enhanced HmsExtraCharge table (already exists, documenting key fields)
CREATE TABLE "hms_extra_charges" (
  "id" SERIAL PRIMARY KEY,
  "admission_id" INTEGER NOT NULL REFERENCES "hms_admissions"("id") ON DELETE CASCADE,
  
  -- Service details
  "description" TEXT NOT NULL,
  "amount" DECIMAL(12,2) NOT NULL,
  "quantity" INTEGER DEFAULT 1,
  "category" "HmsChargeCategory" DEFAULT OTHER,
  "hms_service_id" INTEGER REFERENCES "hms_services"("id"),
  
  -- Performer tracking (CRITICAL for doctor revenue)
  "performer_doctor_id" INTEGER REFERENCES "doctors"("id"),
  "doctor_revenue_amount" DECIMAL(10,2), -- Calculated at time of charge
  
  -- Financial immutability
  "is_voided" BOOLEAN DEFAULT FALSE,
  "voided_at" TIMESTAMP,
  "void_reason" TEXT,
  
  -- Audit trail
  "charged_by_user_id" INTEGER REFERENCES "users"("id"),
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Doctor Revenue Rules (already exists)
CREATE TABLE "hms_service_doctor_rules" (
  "id" SERIAL PRIMARY KEY,
  "doctor_id" INTEGER NOT NULL REFERENCES "doctors"("id"),
  "hms_service_id" INTEGER NOT NULL REFERENCES "hms_services"("id"),
  "revenue_type" "RevenueType" NOT NULL, -- FIXED or PERCENTAGE
  "amount" DECIMAL(10,2) NOT NULL, -- Fixed amount or percentage
  
  UNIQUE("doctor_id", "hms_service_id")
);

-- Service Catalog (already exists)
CREATE TABLE "hms_services" (
  "id" SERIAL PRIMARY KEY,
  "name" TEXT UNIQUE NOT NULL,
  "category" "HmsChargeCategory" DEFAULT SERVICE,
  "base_price" DECIMAL(10,2) NOT NULL,
  "is_active" BOOLEAN DEFAULT TRUE
);
```

## 2. Doctor Revenue Calculation Logic

### 2.1 Revenue Calculation Algorithm

```typescript
interface DoctorRevenueCalculation {
  serviceId: number;
  doctorId: number;
  servicePrice: number;
  quantity: number;
}

async function calculateDoctorRevenue(calculation: DoctorRevenueCalculation): Promise<number> {
  // 1. Get doctor's revenue rule for this service
  const rule = await prisma.hmsServiceDoctorRule.findUnique({
    where: {
      doctorId_hmsServiceId: {
        doctorId: calculation.doctorId,
        hmsServiceId: calculation.serviceId
      }
    }
  });

  if (!rule) {
    return 0; // No revenue rule defined
  }

  const totalServicePrice = calculation.servicePrice * calculation.quantity;

  if (rule.revenueType === 'FIXED') {
    return parseFloat(rule.amount.toString());
  } else {
    // PERCENTAGE
    return totalServicePrice * (parseFloat(rule.amount.toString()) / 100);
  }
}
```

### 2.2 Transaction Flow

1. **Accountant selects service** → System fetches base price from `HmsService`
2. **Accountant selects performer doctor** → System fetches doctor's revenue rule
3. **System calculates doctor's share** → Based on predefined percentage/fixed rules
4. **Transaction recorded** → Creates `HmsExtraCharge` with:
   - Service price snapshot
   - Performer doctor ID
   - Calculated doctor revenue amount
   - Audit trail

## 3. Backend API Design

### 3.1 Service Recording Endpoint

```typescript
// POST /api/hms/admissions/:admissionId/charges
interface CreateChargeRequest {
  hmsServiceId: number;
  performerDoctorId: number;
  quantity?: number;
  notes?: string;
}

interface CreateChargeResponse {
  id: number;
  admissionId: number;
  description: string;
  amount: number;
  quantity: number;
  performerDoctor: {
    id: number;
    name: string;
  };
  doctorRevenueAmount: number;
  createdAt: string;
}
```

### 3.2 Implementation

```typescript
export const createServiceCharge = async (req: Request, res: Response) => {
  try {
    const { admissionId } = req.params;
    const { hmsServiceId, performerDoctorId, quantity = 1, notes } = req.body;

    // Validate admission exists and is active
    const admission = await prisma.hmsAdmission.findFirstOrThrow({
      where: {
        id: parseInt(admissionId),
        status: 'ACTIVE'
      }
    });

    // Get service details
    const service = await prisma.hmsService.findUniqueOrThrow({
      where: { id: hmsServiceId, isActive: true }
    });

    // Calculate doctor's revenue
    const doctorRevenue = await calculateDoctorRevenue({
      serviceId: hmsServiceId,
      doctorId: performerDoctorId,
      servicePrice: parseFloat(service.basePrice.toString()),
      quantity
    });

    // Create charge record (transactional)
    const charge = await prisma.$transaction(async (tx) => {
      const newCharge = await tx.hmsExtraCharge.create({
        data: {
          admissionId: parseInt(admissionId),
          description: service.name,
          amount: service.basePrice,
          quantity,
          category: service.category,
          hmsServiceId,
          performerDoctorId,
          doctorRevenueAmount: doctorRevenue,
          chargedByUserId: req.user!.id
        },
        include: {
          performerDoctor: {
            select: { id: true, name: true }
          }
        }
      });

      // Update admission total
      await tx.hmsAdmission.update({
        where: { id: parseInt(admissionId) },
        data: {
          totalAmount: {
            increment: service.basePrice * quantity
          }
        }
      });

      return newCharge;
    });

    return res.status(201).json(charge);
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};
```

## 4. UI Flow for Accountant

### 4.1 Service Recording Interface

```
┌─────────────────────────────────────────────────────────────┐
│ Patient: John Doe | Admission: ADM-2024-0012 | Ward: ICU    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Add New Service Charge                                      │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Service Category: [CONSULTANT ROUNDS ▼]                │ │
│ │ Service: [Daily Consultation ▼]                        │ │
│ │ Price: EGP 500.00 (readonly)                           │ │
│ │                                                         │ │
│ │ Performed By: [Dr. Ahmed Mohamed ▼]                    │ │
│ │ Doctor's Share: EGP 150.00 (30%) (readonly)            │ │
│ │                                                         │ │
│ │ Quantity: [1]                                          │ │
│ │ Total: EGP 500.00 (readonly)                           │ │
│ │                                                         │ │
│ │ Notes: [_________________________________]              │ │
│ │                                                         │ │
│ │ [CANCEL] [ADD CHARGE]                                  │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ Recent Charges for this Admission:                         │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Date        Service              Performer      Amount   │ │
│ │ 2024-03-14  Radiology X-Ray     Dr. Sara      EGP 800  │ │
│ │ 2024-03-14  Lab Tests           Dr. Omar      EGP 450  │ │
│ │ 2024-03-13  Daily Consultation  Dr. Ahmed     EGP 500  │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 UI Component Logic

```typescript
// React Component Flow
const ServiceChargeForm = ({ admissionId }: { admissionId: number }) => {
  const [selectedService, setSelectedService] = useState<HmsService | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [doctorRevenue, setDoctorRevenue] = useState(0);

  // Calculate doctor's share when service/doctor changes
  useEffect(() => {
    if (selectedService && selectedDoctor) {
      calculateDoctorRevenue(selectedService.id, selectedDoctor.id, quantity)
        .then(setDoctorRevenue);
    }
  }, [selectedService, selectedDoctor, quantity]);

  const handleSubmit = async () => {
    await createServiceCharge({
      admissionId,
      hmsServiceId: selectedService!.id,
      performerDoctorId: selectedDoctor!.id,
      quantity
    });
    // Refresh charges list
  };
};
```

## 5. Monthly Doctor Revenue Report

### 5.1 Revenue Calculation Query

```sql
-- Monthly Doctor Revenue Report
WITH monthly_revenue AS (
  SELECT 
    d.id AS doctor_id,
    d.name AS doctor_name,
    DATE_TRUNC('month', ec.created_at) AS month,
    SUM(ec.doctor_revenue_amount) AS total_revenue,
    COUNT(ec.id) AS total_services,
    SUM(ec.amount) AS total_service_value,
    AVG(ec.doctor_revenue_amount) AS avg_revenue_per_service
  FROM hms_extra_charges ec
  JOIN doctors d ON ec.performer_doctor_id = d.id
  JOIN hms_admissions a ON ec.admission_id = a.id
  WHERE ec.is_voided = FALSE
    AND ec.performer_doctor_id IS NOT NULL
    AND ec.doctor_revenue_amount > 0
    AND ec.created_at >= '2024-03-01'
    AND ec.created_at < '2024-04-01'
  GROUP BY d.id, d.name, DATE_TRUNC('month', ec.created_at)
)
SELECT 
  doctor_name,
  month,
  total_revenue,
  total_services,
  total_service_value,
  ROUND((total_revenue / total_service_value) * 100, 2) AS revenue_percentage,
  avg_revenue_per_service
FROM monthly_revenue
ORDER BY total_revenue DESC;
```

### 5.2 Backend API Endpoint

```typescript
// GET /api/reports/doctor-revenue?month=2024-03
export const getDoctorRevenueReport = async (req: Request, res: Response) => {
  try {
    const { month } = req.query;
    const monthStart = new Date(`${month}-01`);
    const monthEnd = new Date(monthStart);
    monthEnd.setMonth(monthEnd.getMonth() + 1);

    const report = await prisma.$queryRaw`
      SELECT 
        d.id AS doctor_id,
        d.name AS doctor_name,
        SUM(ec.doctor_revenue_amount) AS total_revenue,
        COUNT(ec.id) AS total_services,
        SUM(ec.amount) AS total_service_value,
        AVG(ec.doctor_revenue_amount) AS avg_revenue_per_service
      FROM hms_extra_charges ec
      JOIN doctors d ON ec.performer_doctor_id = d.id
      WHERE ec.is_voided = false
        AND ec.performer_doctor_id IS NOT NULL
        AND ec.doctor_revenue_amount > 0
        AND ec.created_at >= ${monthStart}
        AND ec.created_at < ${monthEnd}
      GROUP BY d.id, d.name
      ORDER BY total_revenue DESC
    `;

    return res.json(report);
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};
```

## 6. Transaction-Based Architecture Rules

### 6.1 Financial Immutability Principles

1. **Never Edit Financial Records** - Only void/refund
2. **Price Snapshot** - Store price at time of transaction
3. **Audit Trail** - Record who created each transaction
4. **Void Support** - Mark records as voided with reason
5. **Running Bills** - Update admission totals continuously

### 6.2 Separation of Concerns

```
Medical Records (Patient Care)          Billing Records (Financial)
├── HmsAdmission                       ├── HmsExtraCharge
├── RoomBed Assignment                 ├── HmsAdmissionPayment  
├── Medical Notes                       ├── Invoice Generation
└── Clinical Documentation             └── Revenue Reports
```

### 6.3 Transaction Flow Diagram

```
Accountant Action
       ↓
Validate Admission Status
       ↓
Fetch Service Details
       ↓
Select Performer Doctor
       ↓
Calculate Doctor Revenue
       ↓
Create HmsExtraCharge (Immutable)
       ↓
Update Admission Total
       ↓
Audit Log Entry
       ↓
Success Response
```

## 7. Implementation Checklist

- [x] Database schema analysis
- [ ] Service catalog management UI
- [ ] Doctor revenue rules configuration
- [ ] Service recording API endpoint
- [ ] Accountant service recording interface
- [ ] Monthly revenue reporting
- [ ] Audit trail implementation
- [ ] Financial immutability testing
- [ ] Integration with existing admission system

This design leverages your existing sophisticated schema while ensuring all requirements for transaction-based service recording and doctor revenue tracking are fully implemented.
