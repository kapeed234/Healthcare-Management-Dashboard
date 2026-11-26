from datetime import datetime, date
from sqlalchemy import Column, Integer, String, Float, Text, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from backend.database import Base

class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    code = Column(String(20), unique=True, nullable=False)
    head_doctor = Column(String(100), nullable=True)
    floor = Column(Integer, default=1)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    doctors = relationship("Doctor", back_populates="department")
    nurses = relationship("Nurse", back_populates="department")
    appointments = relationship("Appointment", back_populates="department")


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    specialization = Column(String(100), nullable=False)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    email = Column(String(100), nullable=True)
    phone = Column(String(30), nullable=True)
    experience_years = Column(Integer, default=5)
    consultation_fee = Column(Float, default=150.0)
    rating = Column(Float, default=4.8)
    status = Column(String(30), default="On Duty")  # 'On Duty', 'In Surgery', 'Off Duty', 'On Call'
    created_at = Column(DateTime, default=datetime.utcnow)

    department = relationship("Department", back_populates="doctors")
    admissions = relationship("Admission", back_populates="doctor")
    appointments = relationship("Appointment", back_populates="doctor")


class Nurse(Base):
    __tablename__ = "nurses"

    id = Column(Integer, primary_key=True, index=True)
    nurse_id = Column(String(50), unique=True, nullable=False)
    name = Column(String(100), nullable=False)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    shift = Column(String(30), default="Morning")  # 'Morning', 'Evening', 'Night'
    contact = Column(String(30), nullable=True)
    status = Column(String(30), default="On Duty")  # 'On Duty', 'Off Duty'
    created_at = Column(DateTime, default=datetime.utcnow)

    department = relationship("Department", back_populates="nurses")


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False, index=True)
    age = Column(Integer, nullable=False)
    gender = Column(String(20), nullable=False)
    blood_group = Column(String(10), nullable=False)
    contact = Column(String(30), nullable=True)
    address = Column(String(255), nullable=True)
    emergency_contact = Column(String(100), nullable=True)
    medical_history = Column(Text, nullable=True)
    allergies = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    admissions = relationship("Admission", back_populates="patient", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="patient", cascade="all, delete-orphan")
    billings = relationship("Billing", back_populates="patient", cascade="all, delete-orphan")


class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True)
    room_number = Column(String(20), unique=True, nullable=False)
    ward_type = Column(String(50), nullable=False)  # 'ICU', 'General Ward', 'Private Suite', 'Semi-Private', 'CCU'
    floor = Column(Integer, default=1)
    bed_count = Column(Integer, default=1)
    occupied_beds = Column(Integer, default=0)
    daily_rate = Column(Float, default=500.0)
    status = Column(String(30), default="Available")  # 'Available', 'Occupied', 'Maintenance'
    created_at = Column(DateTime, default=datetime.utcnow)


class Admission(Base):
    __tablename__ = "admissions"

    id = Column(Integer, primary_key=True, index=True)
    admission_id = Column(String(50), unique=True, nullable=False, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=True)
    room_number = Column(String(20), nullable=True)
    bed_number = Column(String(10), nullable=True)
    admission_type = Column(String(30), nullable=False)  # 'Emergency', 'Elective', 'Urgent'
    admission_date = Column(Date, nullable=False)
    discharge_date = Column(Date, nullable=True)
    diagnosis = Column(String(150), nullable=False)
    test_results = Column(String(50), default="Normal")  # 'Normal', 'Abnormal', 'Inconclusive'
    medication = Column(String(255), nullable=True)
    status = Column(String(30), default="Admitted")  # 'Admitted', 'Discharged', 'Critical', 'Observation'
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="admissions")
    doctor = relationship("Doctor", back_populates="admissions")
    billing = relationship("Billing", back_populates="admission", uselist=False)


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    appointment_id = Column(String(50), unique=True, nullable=False, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    appointment_date = Column(Date, nullable=False)
    time_slot = Column(String(20), nullable=False)
    reason = Column(String(255), nullable=False)
    priority = Column(String(30), default="Routine")  # 'Routine', 'Urgent', 'Emergency'
    status = Column(String(30), default="Scheduled")  # 'Scheduled', 'Completed', 'Cancelled', 'In-Progress'
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="appointments")
    doctor = relationship("Doctor", back_populates="appointments")
    department = relationship("Department", back_populates="appointments")


class Billing(Base):
    __tablename__ = "billing"

    id = Column(Integer, primary_key=True, index=True)
    invoice_id = Column(String(50), unique=True, nullable=False, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    admission_id = Column(Integer, ForeignKey("admissions.id"), nullable=True)
    insurance_provider = Column(String(100), default="None")
    billing_amount = Column(Float, nullable=False)
    discount = Column(Float, default=0.0)
    tax = Column(Float, default=0.0)
    total_amount = Column(Float, nullable=False)
    payment_status = Column(String(30), default="Pending")  # 'Paid', 'Pending', 'Claimed'
    payment_date = Column(Date, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="billings")
    admission = relationship("Admission", back_populates="billing")
