from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field

# ----------------- Base & Department -----------------
class DepartmentBase(BaseModel):
    name: str
    code: str
    head_doctor: Optional[str] = None
    floor: int = 1
    description: Optional[str] = None

class DepartmentResponse(DepartmentBase):
    id: int
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

# ----------------- Doctor -----------------
class DoctorBase(BaseModel):
    name: str
    specialization: str
    department_id: Optional[int] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    experience_years: int = 5
    consultation_fee: float = 150.0
    rating: float = 4.8
    status: str = "On Duty"  # 'On Duty', 'In Surgery', 'Off Duty', 'On Call'

class DoctorCreate(DoctorBase):
    pass

class DoctorUpdate(BaseModel):
    name: Optional[str] = None
    specialization: Optional[str] = None
    department_id: Optional[int] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    experience_years: Optional[int] = None
    consultation_fee: Optional[float] = None
    rating: Optional[float] = None
    status: Optional[str] = None

class DoctorResponse(DoctorBase):
    id: int
    doctor_id: str
    department_name: Optional[str] = None
    patient_count: int = 0
    total_appointments: int = 0
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

# ----------------- Nurse -----------------
class NurseResponse(BaseModel):
    id: int
    nurse_id: str
    name: str
    department_id: Optional[int] = None
    shift: str
    contact: Optional[str] = None
    status: str
    model_config = ConfigDict(from_attributes=True)

# ----------------- Patient -----------------
class PatientBase(BaseModel):
    name: str
    age: int
    gender: str
    blood_group: str
    contact: Optional[str] = None
    address: Optional[str] = None
    emergency_contact: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[str] = None

class PatientCreate(PatientBase):
    diagnosis: Optional[str] = None
    admission_type: Optional[str] = "Elective"
    doctor_id: Optional[int] = None
    room_number: Optional[str] = None
    insurance_provider: Optional[str] = "None"
    billing_amount: Optional[float] = 0.0

class PatientUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    contact: Optional[str] = None
    address: Optional[str] = None
    emergency_contact: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[str] = None

class AdmissionBrief(BaseModel):
    id: int
    admission_id: str
    admission_type: str
    admission_date: date
    discharge_date: Optional[date] = None
    diagnosis: str
    test_results: Optional[str] = "Normal"
    medication: Optional[str] = None
    room_number: Optional[str] = None
    status: str
    doctor_name: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)

class BillingBrief(BaseModel):
    id: int
    invoice_id: str
    insurance_provider: str
    billing_amount: float
    total_amount: float
    payment_status: str
    payment_date: Optional[date] = None
    model_config = ConfigDict(from_attributes=True)

class PatientResponse(PatientBase):
    id: int
    patient_id: str
    created_at: Optional[datetime] = None
    current_status: str = "Discharged"
    current_diagnosis: Optional[str] = None
    assigned_doctor: Optional[str] = None
    room_number: Optional[str] = None
    admission_date: Optional[date] = None
    discharge_date: Optional[date] = None
    admissions: List[AdmissionBrief] = []
    billings: List[BillingBrief] = []
    model_config = ConfigDict(from_attributes=True)

# ----------------- Rooms -----------------
class RoomResponse(BaseModel):
    id: int
    room_number: str
    ward_type: str
    floor: int
    bed_count: int
    occupied_beds: int
    daily_rate: float
    status: str
    model_config = ConfigDict(from_attributes=True)

# ----------------- Appointments -----------------
class AppointmentBase(BaseModel):
    patient_id: int
    doctor_id: int
    department_id: Optional[int] = None
    appointment_date: date
    time_slot: str
    reason: str
    priority: str = "Routine"  # 'Routine', 'Urgent', 'Emergency'
    status: str = "Scheduled"  # 'Scheduled', 'Completed', 'Cancelled', 'In-Progress'
    notes: Optional[str] = None

class AppointmentCreate(AppointmentBase):
    pass

class AppointmentUpdate(BaseModel):
    doctor_id: Optional[int] = None
    appointment_date: Optional[date] = None
    time_slot: Optional[str] = None
    reason: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None

class AppointmentResponse(AppointmentBase):
    id: int
    appointment_id: str
    patient_name: Optional[str] = None
    doctor_name: Optional[str] = None
    department_name: Optional[str] = None
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

# ----------------- Billing -----------------
class BillingResponse(BaseModel):
    id: int
    invoice_id: str
    patient_id: int
    patient_name: Optional[str] = None
    admission_id: Optional[int] = None
    insurance_provider: str
    billing_amount: float
    discount: float
    tax: float
    total_amount: float
    payment_status: str
    payment_date: Optional[date] = None
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

# ----------------- Executive KPIs -----------------
class KPIChange(BaseModel):
    value: float | int | str
    change_pct: float
    is_positive: bool
    subtitle: str

class ExecutiveKPIs(BaseModel):
    total_patients: KPIChange
    total_doctors: KPIChange
    total_nurses: KPIChange
    total_appointments: KPIChange
    total_admissions: KPIChange
    total_discharges: KPIChange
    hospital_revenue: KPIChange
    avg_satisfaction: KPIChange
    active_inpatient_count: int
    available_beds: int
    total_beds: int
    occupancy_rate: float
    db_engine: str
