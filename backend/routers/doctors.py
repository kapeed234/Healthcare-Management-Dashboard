from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from backend.database import get_db
from backend.models import Doctor, Department, Admission, Appointment
from backend.schemas import DoctorCreate, DoctorUpdate

router = APIRouter(prefix="/doctors", tags=["Doctor Management"])

@router.get("")
def list_doctors(
    search: Optional[str] = None,
    department: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Lists doctors with department name, active workload, appointment counts, and availability status.
    """
    query = db.query(Doctor)

    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Doctor.name.ilike(search_fmt),
                Doctor.specialization.ilike(search_fmt),
                Doctor.doctor_id.ilike(search_fmt),
                Doctor.email.ilike(search_fmt)
            )
        )

    if status and status != "All":
        query = query.filter(Doctor.status == status)

    doctors = query.all()
    results = []

    for doc in doctors:
        dept_name = doc.department.name if doc.department else "General"
        if department and department != "All" and dept_name != department:
            continue

        patient_count = db.query(func.count(Admission.id)).filter(
            Admission.doctor_id == doc.id,
            Admission.status.in_(["Admitted", "Critical", "Observation"])
        ).scalar() or 0

        total_appts = db.query(func.count(Appointment.id)).filter(
            Appointment.doctor_id == doc.id
        ).scalar() or 0

        results.append({
            "id": doc.id,
            "doctor_id": doc.doctor_id,
            "name": doc.name,
            "specialization": doc.specialization,
            "department_id": doc.department_id,
            "department_name": dept_name,
            "email": doc.email,
            "phone": doc.phone,
            "experience_years": doc.experience_years,
            "consultation_fee": doc.consultation_fee,
            "rating": doc.rating,
            "status": doc.status,
            "patient_count": patient_count,
            "total_appointments": total_appts,
            "created_at": str(doc.created_at)
        })

    return results


@router.get("/departments")
def list_departments(db: Session = Depends(get_db)):
    """Returns all hospital clinical departments."""
    depts = db.query(Department).all()
    return [
        {
            "id": d.id,
            "name": d.name,
            "code": d.code,
            "head_doctor": d.head_doctor,
            "floor": d.floor,
            "description": d.description
        }
        for d in depts
    ]


@router.post("", status_code=201)
def add_doctor(data: DoctorCreate, db: Session = Depends(get_db)):
    """Registers a new medical doctor onto the hospital system."""
    count = db.query(Doctor).count()
    new_doc_id = f"DOC-{110 + count + 1}"

    doc = Doctor(
        doctor_id=new_doc_id,
        name=data.name.strip(),
        specialization=data.specialization.strip(),
        department_id=data.department_id,
        email=data.email or f"{data.name.lower().replace(' ', '.')}@hospital.org",
        phone=data.phone or "+1 555-0155",
        experience_years=data.experience_years,
        consultation_fee=data.consultation_fee,
        rating=data.rating,
        status=data.status
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return {"message": "Doctor registered successfully", "id": doc.id, "doctor_id": doc.doctor_id}


@router.put("/{doctor_id}")
def update_doctor(doctor_id: int, data: DoctorUpdate, db: Session = Depends(get_db)):
    """Updates doctor credentials, department, and availability status."""
    doc = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Doctor not found")

    update_dict = data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        if value is not None:
            setattr(doc, key, value)

    db.commit()
    db.refresh(doc)
    return {"message": "Doctor details updated successfully", "id": doc.id}


@router.patch("/{doctor_id}/status")
def toggle_doctor_status(doctor_id: int, status: str = Query(...), db: Session = Depends(get_db)):
    """Quick toggle for doctor availability status."""
    doc = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    valid_statuses = ["On Duty", "In Surgery", "Off Duty", "On Call"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Status must be one of {valid_statuses}")

    doc.status = status
    db.commit()
    return {"message": f"Doctor status updated to {status}", "id": doc.id, "status": doc.status}


@router.delete("/{doctor_id}")
def delete_doctor(doctor_id: int, db: Session = Depends(get_db)):
    """Removes a doctor record from the active hospital directory."""
    doc = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Doctor not found")

    db.delete(doc)
    db.commit()
    return {"message": "Doctor record deleted successfully"}
