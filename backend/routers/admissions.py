from typing import Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import desc
from backend.database import get_db
from backend.models import Admission, Patient, Doctor, Room, Billing

router = APIRouter(prefix="/admissions", tags=["Admissions & Bed Management"])

class AdmitRequest(BaseModel):
    patient_id: int
    doctor_id: Optional[int] = None
    room_number: str
    admission_type: str = "Emergency"  # Emergency, Elective, Urgent
    diagnosis: str
    medication: Optional[str] = "Standard clinical observation"

class DischargeRequest(BaseModel):
    discharge_date: Optional[date] = None
    discharge_notes: Optional[str] = "Patient cleared for discharge by attending physician"

@router.get("")
def list_admissions(
    status: Optional[str] = None,
    admission_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Lists hospital admissions with patient, doctor, room details."""
    query = db.query(Admission)
    
    if status and status != "All":
        query = query.filter(Admission.status == status)

    if admission_type and admission_type != "All":
        query = query.filter(Admission.admission_type == admission_type)

    admissions = query.order_by(desc(Admission.id)).limit(100).all()

    results = []
    for adm in admissions:
        pat = adm.patient
        doc = adm.doctor
        results.append({
            "id": adm.id,
            "admission_id": adm.admission_id,
            "patient_id": pat.id if pat else None,
            "patient_code": pat.patient_id if pat else "N/A",
            "patient_name": pat.name if pat else "Unknown",
            "age": pat.age if pat else None,
            "gender": pat.gender if pat else None,
            "blood_group": pat.blood_group if pat else None,
            "doctor_id": doc.id if doc else None,
            "doctor_name": doc.name if doc else "Unassigned",
            "room_number": adm.room_number,
            "bed_number": adm.bed_number,
            "admission_type": adm.admission_type,
            "admission_date": str(adm.admission_date),
            "discharge_date": str(adm.discharge_date) if adm.discharge_date else None,
            "diagnosis": adm.diagnosis,
            "test_results": adm.test_results,
            "medication": adm.medication,
            "status": adm.status
        })
    return results


@router.post("/admit", status_code=201)
def admit_patient(data: AdmitRequest, db: Session = Depends(get_db)):
    """Admits a patient into an available hospital bed and room."""
    pat = db.query(Patient).filter(Patient.id == data.patient_id).first()
    if not pat:
        raise HTTPException(status_code=404, detail="Patient not found")

    # Check room availability
    room = db.query(Room).filter(Room.room_number == data.room_number).first()
    if not room:
        raise HTTPException(status_code=404, detail=f"Room {data.room_number} not found")

    if room.occupied_beds >= room.bed_count:
        raise HTTPException(status_code=400, detail=f"Room {data.room_number} is already at full capacity")

    # Increment room occupied beds
    room.occupied_beds += 1
    if room.occupied_beds >= room.bed_count:
        room.status = "Occupied"

    count = db.query(Admission).count()
    adm = Admission(
        admission_id=f"ADM-{6000 + count + 1}",
        patient_id=data.patient_id,
        doctor_id=data.doctor_id,
        room_number=data.room_number,
        bed_number=f"B-{room.occupied_beds}",
        admission_type=data.admission_type,
        admission_date=date.today(),
        discharge_date=None,
        diagnosis=data.diagnosis,
        test_results="Normal",
        medication=data.medication,
        status="Admitted"
    )
    db.add(adm)
    db.commit()
    db.refresh(adm)
    return {"message": "Patient admitted successfully", "admission_id": adm.admission_id}


@router.post("/{admission_id}/discharge")
def discharge_patient(admission_id: int, data: DischargeRequest, db: Session = Depends(get_db)):
    """Processes patient clinical discharge and frees up bed space in the room."""
    adm = db.query(Admission).filter(Admission.id == admission_id).first()
    if not adm:
        raise HTTPException(status_code=404, detail="Admission record not found")

    if adm.status == "Discharged":
        raise HTTPException(status_code=400, detail="Patient has already been discharged")

    adm.status = "Discharged"
    adm.discharge_date = data.discharge_date or date.today()

    # Free up bed in the room
    if adm.room_number:
        room = db.query(Room).filter(Room.room_number == adm.room_number).first()
        if room and room.occupied_beds > 0:
            room.occupied_beds -= 1
            if room.status == "Occupied":
                room.status = "Available"

    # Mark associated billing as finalized
    if adm.billing:
        adm.billing.payment_date = adm.discharge_date

    db.commit()
    return {"message": "Patient discharged successfully and bed released", "id": adm.id}


@router.get("/rooms")
def list_rooms(db: Session = Depends(get_db)):
    """Returns all rooms with bed occupancy counts and statuses."""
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
