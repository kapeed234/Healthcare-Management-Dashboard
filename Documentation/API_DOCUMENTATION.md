# Healthcare Management & Analytics REST API Documentation

Base URL: `http://127.0.0.1:8000/api`
Interactive Swagger Docs: `http://127.0.0.1:8000/docs`
ReDoc Interface: `http://127.0.0.1:8000/redoc`

---

## 1. Overview Dashboard

### `GET /api/overview/kpis`
Returns the 8 high-level hospital KPIs with trend deltas, bed occupancy stats, and active database engine.
**Response**:
```json
{
  "total_patients": { "value": 1500, "change_pct": 8.4, "is_positive": true, "subtitle": "vs previous month" },
  "total_doctors": { "value": 10, "change_pct": 4.2, "is_positive": true, "subtitle": "Active on medical roster" },
  "total_nurses": { "value": 8, "change_pct": 2.5, "is_positive": true, "subtitle": "Across 3 operational shifts" },
  "total_appointments": { "value": 20, "change_pct": 12.8, "is_positive": true, "subtitle": "Consultations booked" },
  "total_admissions": { "value": 1500, "change_pct": -3.1, "is_positive": false, "subtitle": "173 currently inpatient" },
  "total_discharges": { "value": 1327, "change_pct": 6.7, "is_positive": true, "subtitle": "Safe clinical discharges" },
  "hospital_revenue": { "value": "$38.25M", "change_pct": 14.5, "is_positive": true, "subtitle": "Gross billed treatment revenue" },
  "avg_satisfaction": { "value": "4.87 / 5.0", "change_pct": 1.8, "is_positive": true, "subtitle": "Based on 1,420 patient reviews" },
  "active_inpatient_count": 173,
  "available_beds": 9,
  "total_beds": 25,
  "occupancy_rate": 64.0,
  "db_engine": "MySQL / SQLite"
}
```

### `GET /api/overview/recent-admissions`
Query Params: `limit` (default: 6)
Returns latest patient admissions with attending doctor and bed assignment.

### `GET /api/overview/rooms-summary`
Returns live room ward occupancy status, total bed count, and daily rates.

### `GET /api/overview/emergency-alerts`
Returns real-time triage alerts for critical inpatients and urgent priority appointments.

---

## 2. Patient Management

### `GET /api/patients`
Query Params:
- `page` (int, default: 1)
- `limit` (int, default: 25)
- `search` (string, optional: name, ID, contact)
- `blood_group` (string, optional: A+, A-, B+, B-, AB+, AB-, O+, O-)
- `gender` (string, optional: Male, Female, Other)
- `status` (string, optional: Admitted, Discharged, Critical, Observation)
- `condition` (string, optional: Cancer, Diabetes, Asthma, Obesity, Hypertension, Arthritis)

### `GET /api/patients/{id}`
Returns complete 360-degree patient clinical profile, past admission history, lab test results, and billing invoices.

### `POST /api/patients`
Registers a new patient.
**Request Body**:
```json
{
  "name": "Sarah Connor",
  "age": 34,
  "gender": "Female",
  "blood_group": "O+",
  "contact": "+1 555-0391",
  "address": "742 Evergreen Terrace",
  "emergency_contact": "+1 555-0392",
  "medical_history": "Mild seasonal allergies",
  "diagnosis": "Asthma",
  "admission_type": "Elective",
  "doctor_id": 1,
  "room_number": "GEN-301",
  "insurance_provider": "Blue Cross",
  "billing_amount": 12500.00
}
```

### `PUT /api/patients/{id}`
Updates existing patient demographics and clinical records.

### `DELETE /api/patients/{id}`
Deletes patient record and linked admissions/appointments.

---

## 3. Doctor Management

### `GET /api/doctors`
Query Params: `search`, `department`, `status`
Returns doctors with department details, patient workload, total appointments, and rating.

### `POST /api/doctors`
Registers a new doctor into the directory.

### `PUT /api/doctors/{id}`
Updates doctor profile, consultation fee, and credentials.

### `PATCH /api/doctors/{id}/status?status=On Duty`
Instant availability toggle ('On Duty', 'In Surgery', 'Off Duty', 'On Call').

---

## 4. Appointment Management

### `GET /api/appointments`
Query Params: `search`, `status`, `priority`, `doctor_id`, `appointment_date`

### `POST /api/appointments`
Schedules an appointment.
**Request Body**:
```json
{
  "patient_id": 1,
  "doctor_id": 2,
  "department_id": 2,
  "appointment_date": "2026-12-01",
  "time_slot": "10:30 AM",
  "reason": "Neurology cranial checkup",
  "priority": "Urgent",
  "notes": "Patient experiencing recurring morning headaches"
}
```

### `PUT /api/appointments/{id}`
Reschedules appointment date, time, reason, or status.

### `PATCH /api/appointments/{id}/cancel`
Cancels scheduled appointment.

---

## 5. Admissions & Bed Management

### `GET /api/admissions`
Lists active inpatients with bed numbers, admission categories, and attending doctors.

### `POST /api/admissions/admit`
Admits patient and reserves a bed in the selected room.

### `POST /api/admissions/{id}/discharge`
Discharges patient, logs discharge timestamp, and frees up hospital bed.

---

## 6. Billing & Revenue Management

### `GET /api/billing`
Lists invoices with filters for insurance provider and payment status (`Paid`, `Pending`, `Claimed`).

### `GET /api/billing/summary`
Returns financial metrics: Gross revenue, collected revenue, pending claims, and collection rate %.

### `PATCH /api/billing/{id}/status?status=Paid`
Updates invoice settlement status.

---

## 7. Healthcare Data Analytics

### `GET /api/analytics/monthly-admissions`
Returns monthly admissions and billed revenue timeseries.

### `GET /api/analytics/medical-conditions`
Returns patient volume, stay duration, and financial metrics by medical diagnosis.

### `GET /api/analytics/demographics`
Returns cross-tabulated age distribution by gender.

### `GET /api/analytics/insurance`
Returns market share and gross revenue per insurance carrier.

### `POST /api/analytics/generate-seaborn-charts`
Generates high-resolution Matplotlib & Seaborn static charts into `Screenshots/`.
