# Healthcare Database Architecture & Schema Documentation

## 1. System Overview
The **Healthcare Management & Analytics System** utilizes an ANSI-compliant relational schema implemented for **MySQL 8.0+** with seamless dual-engine **SQLite** fallback for rapid offline development. The schema is normalized to 3NF (Third Normal Form) to eliminate data redundancy while maintaining indexed lookups for high-throughput clinical queries and analytical reporting.

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    DEPARTMENTS ||--o{ DOCTORS : employs
    DEPARTMENTS ||--o{ NURSES : assigns
    DEPARTMENTS ||--o{ APPOINTMENTS : categorizes
    DOCTORS ||--o{ ADMISSIONS : attends
    DOCTORS ||--o{ APPOINTMENTS : conducts
    PATIENTS ||--o{ ADMISSIONS : undergoes
    PATIENTS ||--o{ APPOINTMENTS : books
    PATIENTS ||--o{ BILLING : billed_to
    ADMISSIONS ||--o| BILLING : generates
    ROOMS ||--o{ ADMISSIONS : accommodates
```

---

## 3. Data Dictionary

### Table: `departments`
Stores clinical and medical departments in the hospital facility.
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INT | PK, AUTO_INCREMENT | Unique department surrogate ID |
| `name` | VARCHAR(100) | NOT NULL, UNIQUE | Clinical department name (e.g., Cardiology) |
| `code` | VARCHAR(20) | NOT NULL, UNIQUE | Department acronym code (e.g., CARD) |
| `head_doctor` | VARCHAR(100) | NULL | Chief medical officer / department head |
| `floor` | INT | DEFAULT 1 | Hospital building floor location |
| `description` | TEXT | NULL | Department specialties description |

### Table: `doctors`
Stores doctor profiles, credentials, department links, and availability states.
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INT | PK, AUTO_INCREMENT | Surrogate doctor ID |
| `doctor_id` | VARCHAR(50) | NOT NULL, UNIQUE | Human-readable ID (e.g., DOC-101) |
| `name` | VARCHAR(100) | NOT NULL | Doctor full name and title |
| `specialization`| VARCHAR(100) | NOT NULL | Medical specialty |
| `department_id` | INT | FK -> departments(id) | Associated department |
| `email` | VARCHAR(100) | UNIQUE | Professional email address |
| `phone` | VARCHAR(30) | NULL | Contact phone number |
| `experience_years`| INT | DEFAULT 1 | Total practicing years |
| `consultation_fee`| DECIMAL(10,2) | DEFAULT 150.00 | Standard consultation fee |
| `rating` | DECIMAL(3,2) | DEFAULT 4.80 | Average patient satisfaction score (1-5) |
| `status` | ENUM | On Duty, In Surgery, Off Duty, On Call | Current real-time clinical availability |

### Table: `nurses`
Tracks nursing staff, department allocations, and operational shift rosters.
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INT | PK, AUTO_INCREMENT | Surrogate nurse ID |
| `nurse_id` | VARCHAR(50) | NOT NULL, UNIQUE | Human-readable ID (e.g., NUR-201) |
| `name` | VARCHAR(100) | NOT NULL | Nurse full name |
| `department_id` | INT | FK -> departments(id) | Unit assignment |
| `shift` | ENUM | Morning, Evening, Night | Active work shift |
| `contact` | VARCHAR(30) | NULL | Emergency phone number |
| `status` | ENUM | On Duty, Off Duty | Shift presence status |

### Table: `patients`
Comprehensive patient master records and clinical demographics.
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INT | PK, AUTO_INCREMENT | Patient record ID |
| `patient_id` | VARCHAR(50) | NOT NULL, UNIQUE | Clinical identifier (e.g., PAT-1001) |
| `name` | VARCHAR(100) | NOT NULL | Patient legal name |
| `age` | INT | NOT NULL, CHECK(age >= 0) | Patient age |
| `gender` | ENUM | Male, Female, Other | Gender identity |
| `blood_group` | ENUM | A+, A-, B+, B-, AB+, AB-, O+, O- | Blood type |
| `contact` | VARCHAR(30) | NULL | Patient phone number |
| `address` | VARCHAR(255) | NULL | Residential address |
| `emergency_contact` | VARCHAR(100) | NULL | Next of kin emergency contact |
| `medical_history`| TEXT | NULL | Past clinical history & chronic conditions |
| `allergies` | VARCHAR(255) | NULL | Known drug or environmental allergies |

### Table: `rooms`
Facility bed inventory and ward capacity tracking.
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INT | PK, AUTO_INCREMENT | Room record ID |
| `room_number` | VARCHAR(20) | NOT NULL, UNIQUE | Room label (e.g., ICU-101, GEN-301) |
| `ward_type` | ENUM | ICU, General Ward, Private Suite, Semi-Private, CCU | Ward categorization |
| `floor` | INT | DEFAULT 1 | Building floor |
| `bed_count` | INT | DEFAULT 1 | Total beds in room |
| `occupied_beds`| INT | DEFAULT 0 | Currently allocated beds |
| `daily_rate` | DECIMAL(10,2) | NOT NULL | Cost per day of stay |
| `status` | ENUM | Available, Occupied, Maintenance | Ward availability flag |

### Table: `admissions`
Hospital stay admissions, clinical tracking, and discharge logs.
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INT | PK, AUTO_INCREMENT | Admission ID |
| `admission_id` | VARCHAR(50) | NOT NULL, UNIQUE | Hospital admission code (ADM-501) |
| `patient_id` | INT | FK -> patients(id) | Associated patient |
| `doctor_id` | INT | FK -> doctors(id) | Attending physician |
| `room_number` | VARCHAR(20) | NULL | Assigned hospital room |
| `admission_type`| ENUM | Emergency, Elective, Urgent | Triage intake category |
| `admission_date`| DATE | NOT NULL | Date admitted |
| `discharge_date`| DATE | NULL | Date discharged |
| `diagnosis` | VARCHAR(150) | NOT NULL | Primary medical diagnosis |
| `test_results` | ENUM | Normal, Abnormal, Inconclusive | Lab test outcome |
| `medication` | VARCHAR(255) | NULL | Administered medications |
| `status` | ENUM | Admitted, Discharged, Critical, Observation | Active patient clinical state |

### Table: `appointments`
Outpatient visits and clinical consultations.
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INT | PK, AUTO_INCREMENT | Appointment ID |
| `appointment_id`| VARCHAR(50) | NOT NULL, UNIQUE | Booking reference (APT-701) |
| `patient_id` | INT | FK -> patients(id) | Patient receiving care |
| `doctor_id` | INT | FK -> doctors(id) | Doctor booked |
| `department_id` | INT | FK -> departments(id) | Clinical department |
| `appointment_date`| DATE | NOT NULL | Appointment date |
| `time_slot` | VARCHAR(20) | NOT NULL | Scheduled slot (e.g., 09:30 AM) |
| `reason` | VARCHAR(255) | NOT NULL | Chief complaint / purpose |
| `priority` | ENUM | Routine, Urgent, Emergency | Clinical priority |
| `status` | ENUM | Scheduled, Completed, Cancelled, In-Progress | Session status |

### Table: `billing`
Invoices, insurance claim processing, and revenue records.
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INT | PK, AUTO_INCREMENT | Billing record ID |
| `invoice_id` | VARCHAR(50) | NOT NULL, UNIQUE | Invoice code (INV-901) |
| `patient_id` | INT | FK -> patients(id) | Billed patient |
| `admission_id` | INT | FK -> admissions(id) | Associated hospital stay |
| `insurance_provider` | VARCHAR(100) | DEFAULT 'None' | Insurance claim entity |
| `billing_amount`| DECIMAL(12,2) | NOT NULL | Base charge amount |
| `discount` | DECIMAL(10,2) | DEFAULT 0.00 | Applied institutional concession |
| `tax` | DECIMAL(10,2) | DEFAULT 0.00 | Healthcare tax |
| `total_amount` | DECIMAL(12,2) | NOT NULL | Net receivable amount |
| `payment_status`| ENUM | Paid, Pending, Claimed | Payment state |
| `payment_date` | DATE | NULL | Date payment settled |

---

## 4. Analytical Views & Query Optimization
- `v_executive_kpis`: Real-time aggregated computation for Executive KPI cards.
- `v_doctor_workload`: Aggregated patient count and appointment metrics per doctor.
- Indexes on foreign keys and commonly filtered columns (`status`, `admission_date`, `blood_group`, `name`, `payment_status`).
