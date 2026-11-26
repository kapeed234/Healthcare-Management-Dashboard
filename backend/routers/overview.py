from typing import List, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc
from backend.database import get_db, ACTIVE_DB_TYPE
from backend.models import Admission, Patient, Doctor, Appointment, Room
from backend.services.analytics_service import get_executive_kpis

router = APIRouter(prefix="/overview", tags=["Overview Dashboard"])

@router.get("/kpis")
def get_kpis(db: Session = Depends(get_db)):
    """Returns the 8 executive dashboard KPIs, bed counts, and occupancy."""
    return get_executive_kpis(db, db_engine_type=ACTIVE_DB_TYPE)

@router.get("/recent-admissions")
def get_recent_admissions(limit: int = 6, db: Session = Depends(get_db)):
    """Returns recent hospital admissions with clinical details and status."""
    admissions = (
        db.query(Admission)
        .order_by(desc(Admission.id))
        .limit(limit)
        .all()
    )
    result = []
    for adm in admissions:
        pat = adm.patient
        doc = adm.doctor
        result.append({
            "id": adm.id,
            "admission_id": adm.admission_id,
            "patient_id": pat.patient_id if pat else "N/A",
            "patient_name": pat.name if pat else "Unknown",
            "age": pat.age if pat else None,
            "gender": pat.gender if pat else None,
            "blood_group": pat.blood_group if pat else None,
            "diagnosis": adm.diagnosis,
            "admission_type": adm.admission_type,
            "admission_date": str(adm.admission_date),
            "discharge_date": str(adm.discharge_date) if adm.discharge_date else None,
            "room_number": adm.room_number or "Triage",
            "doctor_name": doc.name if doc else "On-Call Physician",
            "status": adm.status
        })
    return result

@router.get("/rooms-summary")
def get_rooms_summary(db: Session = Depends(get_db)):
    """Returns summary of hospital wards and room bed occupancies."""
    rooms = db.query(Room).all()
    return [
        {
            "id": r.id,
            "room_number": r.room_number,
            "ward_type": r.ward_type,
            "floor": r.floor,
            "bed_count": r.bed_count,
            "occupied_beds": r.occupied_beds,
            "available_beds": max(0, r.bed_count - r.occupied_beds),
            "daily_rate": r.daily_rate,
            "status": r.status
        }
        for r in rooms
    ]

@router.get("/emergency-alerts")
def get_emergency_alerts(db: Session = Depends(get_db)):
    """Returns emergency priorities and critical patient alerts."""
    critical_admissions = db.query(Admission).filter(Admission.status == "Critical").all()
    urgent_appointments = db.query(Appointment).filter(
        Appointment.priority.in_(["Emergency", "Urgent"]),
        Appointment.status == "Scheduled"
    ).all()
    
    alerts = []
    for ca in critical_admissions:
        alerts.append({
            "type": "CRITICAL_PATIENT",
            "severity": "high",
            "title": f"Critical Condition: {ca.patient.name if ca.patient else 'Patient'}",
            "description": f"Diagnosis: {ca.diagnosis}. Room: {ca.room_number}. Immediate physician monitoring required.",
            "timestamp": str(ca.admission_date)
        })
    for ua in urgent_appointments:
        alerts.append({
            "type": "URGENT_APPOINTMENT",
            "severity": "medium",
            "title": f"{ua.priority} Consultation: {ua.patient.name if ua.patient else 'Patient'}",
            "description": f"With {ua.doctor.name if ua.doctor else 'Doctor'} at {ua.time_slot}. Reason: {ua.reason}",
            "timestamp": str(ua.appointment_date)
        })
    return alerts
