# System Architecture Documentation

## Healthcare Management and Analytics Dashboard

```
┌──────────────────────────────────────────────────────────────┐
│                    REACT SPA FRONTEND (Vite)                 │
│  - Tailwind CSS Styling & Glassmorphic UI Design             │
│  - Lucide React Iconography                                  │
│  - Recharts Dynamic Hospital Operational Charts              │
│  - Executive KPIs, Patients, Doctors, Appointments, Beds     │
└──────────────────────────────┬───────────────────────────────┘
                               │ JSON / HTTP REST
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                   FASTAPI BACKEND SERVICE                     │
│  - Overview Dashboard Router (/api/overview)                 │
│  - Patient Management CRUD & Search (/api/patients)          │
│  - Doctor Roster & Workload Router (/api/doctors)            │
│  - Appointment Scheduling Router (/api/appointments)         │
│  - Admissions & Bed Management Router (/api/admissions)      │
│  - Billing & Invoicing Router (/api/billing)                 │
│  - Clinical Analytics Router (/api/analytics)                │
└──────────────┬───────────────────────────────┬───────────────┘
               │                               │
               ▼                               ▼
┌──────────────────────────────┐ ┌──────────────────────────────┐
│  SQL DATABASE (SQLAlchemy)    │ │ PANDAS / NUMPY ANALYTICS ENG │
│  - MySQL 8.0 Primary Dialect │ │ - 54,800+ Patient Records    │
│  - SQLite Seamless Fallback  │ │ - Length of Stay & Diagnosis │
│  - 3NF Relational Structure  │ │ - Demographic Cross-tabs     │
│  - Views: KPIs & Workloads   │ │ - Matplotlib/Seaborn Figures │
└──────────────────────────────┘ └──────────────────────────────┘
```

---

## 1. System Components

### Frontend Application
- **Vite + React 18**: Single-Page Application (SPA) designed for hospital administrators, clinical heads, and operational directors.
- **Tailwind CSS 3**: Clinical design language utilizing modern healthcare tones (teal, emerald, slate, rose, and amber accents).
- **Recharts**: High-framerate interactive client-side charting (admissions trend, stay duration by condition, age/gender breakdown, insurance provider market share).
- **Lucide Icons**: Intuitive iconography across hospital metrics and patient statuses.

### Backend REST API
- **FastAPI**: Modern, high-performance asynchronous Python web framework with automatic OpenAPI 3.0 (Swagger) generation.
- **SQLAlchemy ORM**: Entity mapping for Departments, Doctors, Nurses, Patients, Rooms, Admissions, Appointments, and Invoices.
- **Auto-Fallback Dual DB Engine**: Tries connecting to MySQL using `.env` or defaults; if MySQL is unavailable, seamlessly boots a SQLite database loaded with hospital seed data.

### Healthcare Analytics Engine
- **Pandas & NumPy**: Deep data processing on 54,000+ patient records (`Dataset/healthcare_cleaned.csv`).
- **Matplotlib & Seaborn**: Generates high-resolution statistical figures directly into `Screenshots/` for board meetings and reports.

---

## 2. Directory Structure

```
Healthcare-Management-Dashboard/
├── backend/
│   ├── main.py                  # FastAPI server entry point
│   ├── config.py                # Configuration and environment variables
│   ├── database.py              # Engine factory & DB session manager
│   ├── models.py                # SQLAlchemy ORM models
│   ├── schemas.py               # Pydantic validation schemas
│   ├── services/
│   │   ├── analytics_service.py # Pandas/NumPy analytics & Seaborn plots
│   │   └── seed_service.py      # Database auto-seed loader
│   └── routers/
│       ├── overview.py          # Executive KPIs & emergency triage
│       ├── patients.py          # Patient directory & clinical drawer
│       ├── doctors.py           # Doctor roster & workload metrics
│       ├── appointments.py      # Outpatient appointments scheduling
│       ├── admissions.py        # Inpatient wards & bed release
│       ├── billing.py           # Invoices & financial revenue
│       └── analytics.py         # Analytical endpoints & static charts
├── frontend/
│   ├── src/
│   │   ├── components/          # Sidebar, Header, KPICard
│   │   ├── pages/               # 8 full dashboard modules
│   │   ├── App.jsx              # Tab orchestration & toast system
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── SQL/
│   ├── schema.sql               # MySQL DDL relational schema & views
│   └── seed_data.sql            # Core hospital seed records
├── Documentation/
│   ├── DATABASE_SCHEMA.md       # Complete ERD & Data Dictionary
│   ├── API_DOCUMENTATION.md     # REST API endpoint reference
│   └── SYSTEM_ARCHITECTURE.md   # High-level architecture
├── Dataset/                     # Cleaned healthcare dataset (54,000+ rows)
├── Screenshots/                 # Generated static analytics charts
├── run_system.py                # Unified launcher script
├── start.bat                    # Double-click launcher for Windows
└── README.md                    # Project overview & documentation
```
