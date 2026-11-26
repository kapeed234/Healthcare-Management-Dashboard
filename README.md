# Healthcare Management and Analytics Dashboard

A modern, professional, enterprise-grade healthcare management and clinical analytics platform designed for hospital administrators, department heads, and medical directors.

Built from scratch using **React 18**, **Tailwind CSS**, **FastAPI**, **SQLAlchemy**, **MySQL**, **Pandas**, **NumPy**, **Matplotlib**, and **Seaborn**.

---

## 🌟 Key Features

### 1. Executive Overview Dashboard
- **8 Core Healthcare KPIs**: Total Patients, Total Doctors, Total Nurses, Total Appointments, Total Admissions, Total Discharges, Gross Hospital Revenue, and Average Patient Satisfaction.
- **Interactive KPI Cards**: Visual icon badge, percentage change indicator (+8.4% vs last month), comparison subtext, and trend indicators.
- **Real-Time Ward & Bed Occupancy**: Live gauge of facility bed capacity, occupied beds, and immediately assignable beds across ICU, CCU, and General Wards.
- **Admissions & Revenue Timeseries**: Dynamic area chart mapping monthly clinical intake volume against gross hospital revenue.
- **Recent Admissions Feed**: Live clinical triage intake table with patient demographics, room number, attending doctor, and status badges.

### 2. Patient Management Module
- Comprehensive patient directory with search (by Name, ID, Phone, Address) and multi-dimensional filters (Blood Group, Gender, Condition, Clinical Status).
- **360-Degree Patient Profile Drawer**: View complete clinical history, past hospital admissions, prescribed medications, diagnostic lab test results, and billing invoices.
- **CRUD Operations**: Add new patient, edit demographics, and safe deletion with cascade warning.
- **Data Export**: Export patient records to CSV with a single click.

### 3. Doctor & Medical Staff Management
- Specialist directory featuring department, experience (years), consultation fee, satisfaction rating (stars), and active inpatient load.
- **Real-Time Availability Toggle**: Switch physician states instantly between `On Duty`, `In Surgery`, `On Call`, and `Off Duty`.
- **Workload Metrics**: Track admissions managed and appointments scheduled per specialist.

### 4. Appointment Scheduling Management
- Outpatient booking system with patient selection, specialist doctor matching, date & time slot reservation, clinical reason, and priority triage (`Routine`, `Urgent`, `Emergency`).
- Status workflow (`Scheduled`, `In-Progress`, `Completed`, `Cancelled`).

### 5. Inpatient Admissions & Bed Management
- Hospital ward visual floor plan with bed status (`Available`, `Occupied`, `Maintenance`) across ICU, CCU, General Wards, and Private Suites.
- **One-Click Clinical Discharge**: Automatically sets discharge timestamp, logs discharge notes, and frees up hospital bed capacity.

### 6. Billing & Revenue Management
- Gross billed revenue, collected amount, pending claims, and collection rate (%) tracking.
- Filter invoices by settlement status (`Paid`, `Pending`, `Claimed`) and insurance carrier (`Medicare`, `Blue Cross`, `Aetna`, `Cigna`, `UnitedHealthcare`).
- One-click invoice status settlement.

### 7. Healthcare Clinical Analytics (Senior Data Analyst Module)
- Powered by **Pandas** and **NumPy** running on the cleaned 54,800+ patient records:
  - Longitudinal monthly admissions trend
  - Average Length of Stay (LOS) by medical condition
  - Patient demographic distribution (Age cohorts crossed with Gender)
  - Insurance provider market share and total claim revenue
  - Admission category proportions (Emergency vs Elective vs Urgent)
  - Diagnostic laboratory test outcome distribution (Normal, Abnormal, Inconclusive)
- **Publication-Ready Figures**: Automated generation of high-resolution **Matplotlib** and **Seaborn** static plots into `Screenshots/` with interactive lightbox preview.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide React, Recharts |
| **Backend** | Python 3.13, FastAPI, Uvicorn, Pydantic v2 |
| **Database** | MySQL 8.0+ (with automatic seamless SQLite dual fallback) |
| **Data Analytics** | Pandas, NumPy, Matplotlib, Seaborn |

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.10+ (Python 3.13 installed in `venv`)
- Node.js 18+ & npm (Node v24 and npm 11 installed)
- MySQL Server 8.0 (optional — runs out of the box with built-in SQLite database seeded from the dataset!)

### One-Click Launch (Windows)
Double-click `start.bat` or run:
```powershell
python run_system.py
```

This single command will:
1. Verify database tables and automatically seed records from `Dataset/healthcare_cleaned.csv`.
2. Start the FastAPI backend server on `http://127.0.0.1:8000`.
3. Start the Vite React frontend on `http://localhost:3000`.
4. Launch your default browser to `http://localhost:3000`.

### Manual Startup

#### 1. Backend Server
```powershell
.\venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation will be live at: `http://127.0.0.1:8000/docs`

#### 2. Frontend Development Server
```powershell
cd frontend
npm run dev
```
Open `http://localhost:3000` in your web browser.

---

## 🗄️ Database Setup (MySQL)

To connect directly to your local MySQL 8.0 instance:
1. Open MySQL Workbench or CLI and run the schema file:
```sql
SOURCE SQL/schema.sql;
SOURCE SQL/seed_data.sql;
```
2. Configure your credentials in `.env` or system environment:
```env
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=healthcare_db
```

---

## 📚 Documentation
- [Database Schema & ERD](Documentation/DATABASE_SCHEMA.md)
- [REST API Specifications](Documentation/API_DOCUMENTATION.md)
- [System Architecture](Documentation/SYSTEM_ARCHITECTURE.md)
