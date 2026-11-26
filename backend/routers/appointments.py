from typing import List, Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_
from backend.database import get_db
from backend.models import Appointment, Patient, Doctor, Department
from backend.schemas import AppointmentCreate, AppointmentUpdate

router = APIRouter(prefix="/appointments", tags=["Appointment Management"])

@router.get("")
def list_appointments(
    search: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    doctor_id: Optional[int] = None,
    appointment_date: Optional[date] = None,
    db: Session = Depends(get_db)
):
    """Lists appointments with filters for status, priority, doctor, and date."""
    query = db.query(Appointment)

    if status and status != "All":
        query = query.filter(Appointment.status == status)

    if priority and priority != "All":
        query = query.filter(Appointment.priority == priority)

    if doctor_id:
        query = query.filter(Appointment.doctor_id == doctor_id)

    if appointment_date:
        query = query.filter(Appointment.appointment_date == appointment_date)

    appointments = query.order_by(desc(Appointment.appointment_date), desc(Appointment.id)).all()

    results = []
    for apt in appointments:
        pat = apt.patient
        doc = apt.doctor
        dept = apt.department

        # Search matching
        if search:
            search_lower = search.lower()
            pat_match = pat and (search_lower in pat.name.lower() or search_lower in pat.patient_id.lower())
            doc_match = doc and search_lower in doc.name.lower()
            reason_match = search_lower in apt.reason.lower()
            if not (pat_match or doc_match or reason_match):
                continue

        results.append({
            "id": apt.id,
            "appointment_id": apt.appointment_id,
            "patient_id": apt.patient_id,
            "patient_name": pat.name if pat else "Unknown",
            "patient_contact": pat.contact if pat else None,
            "doctor_id": apt.doctor_id,
            "doctor_name": doc.name if doc else "Unassigned",
            "department_id": apt.department_id,
            "department_name": dept.name if dept else (doc.specialization if doc else "General"),
            "appointment_date": str(apt.appointment_date),
            "time_slot": apt.time_slot,
            "reason": apt.reason,
            "priority": apt.priority,
            "status": apt.status,
            "notes": apt.notes,
            "created_at": str(apt.created_at)
        })

    return results


@router.post("", status_code=201)
def book_appointment(data: AppointmentCreate, db: Session = Depends(get_db)):
    """Schedules a new patient consultation appointment."""
    pat = db.query(Patient).filter(Patient.id == data.patient_id).first()
    if not pat:
        raise HTTPException(status_code=404, detail="Patient not found")

    doc = db.query(Doctor).filter(Doctor.id == data.doctor_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Doctor not found")

    count = db.query(Appointment).count()
    apt_id = f"APT-{7100 + count + 1}"

    dept_id = data.department_id or doc.department_id

    apt = Appointment(
        appointment_id=apt_id,
        patient_id=data.patient_id,
        doctor_id=data.doctor_id,
        department_id=dept_id,
        appointment_date=data.appointment_date,
        time_slot=data.time_slot,
        reason=data.reason,
        priority=data.priority,
        status="Scheduled",
        notes=data.notes
    )
    db.add(apt)
    db.commit()
    db.refresh(apt)
    return {"message": "Appointment scheduled successfully", "id": apt.id, "appointment_id": apt.appointment_id}


@router.put("/{appointment_id}")
def update_appointment(appointment_id: int, data: AppointmentUpdate, db: Session = Depends(get_db)):
    """Updates appointment schedule, time slot, reason, or status."""
    apt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not apt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    update_dict = data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        if value is not None:
            setattr(apt, key, value)

    db.commit()
    db.refresh(apt)
    return {"message": "Appointment updated successfully", "id": apt.id}


@router.patch("/{appointment_id}/cancel")
def cancel_appointment(appointment_id: int, db: Session = Depends(get_db)):
    """Cancels a scheduled appointment."""
    apt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not apt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    apt.status = "Cancelled"
    db.commit()
    return {"message": "Appointment cancelled successfully", "id": apt.id}


@router.delete("/{appointment_id}")
def delete_appointment(appointment_id: int, db: Session = Depends(get_db)):
    """Deletes an appointment record permanently."""
    apt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not apt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    db.delete(apt)
    db.commit()
    return {"message": "Appointment removed successfully"}
