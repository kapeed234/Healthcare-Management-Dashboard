from typing import List, Optional
from datetime import date, datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_
from backend.database import get_db
from backend.models import Patient, Admission, Doctor, Billing, Room
from backend.schemas import PatientCreate, PatientUpdate, PatientResponse

router = APIRouter(prefix="/patients", tags=["Patient Management"])

@router.get("")
def list_patients(
    page: int = Query(1, ge=1),
    limit: int = Query(25, ge=1, le=200),
    search: Optional[str] = None,
    blood_group: Optional[str] = None,
    gender: Optional[str] = None,
    status: Optional[str] = None,
    condition: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Lists patients with comprehensive search, filtering, and pagination.
    """
    query = db.query(Patient)

    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Patient.name.ilike(search_fmt),
                Patient.patient_id.ilike(search_fmt),
                Patient.contact.ilike(search_fmt),
                Patient.address.ilike(search_fmt)
            )
        )

    if blood_group and blood_group != "All":
        query = query.filter(Patient.blood_group == blood_group)

    if gender and gender != "All":
        query = query.filter(Patient.gender == gender)

    total_count = query.count()
    offset = (page - 1) * limit
    patients = query.order_by(desc(Patient.id)).offset(offset).limit(limit).all()

    items = []
    for pat in patients:
        latest_adm = (
            db.query(Admission)
            .filter(Admission.patient_id == pat.id)
            .order_by(desc(Admission.id))
            .first()
        )
        
        current_status = latest_adm.status if latest_adm else "Discharged"
        if status and status != "All" and current_status != status:
            continue
        if condition and condition != "All" and (not latest_adm or latest_adm.diagnosis != condition):
            continue

        assigned_doctor = latest_adm.doctor.name if (latest_adm and latest_adm.doctor) else "Unassigned"
        diagnosis = latest_adm.diagnosis if latest_adm else "General Evaluation"
        room = latest_adm.room_number if latest_adm else "N/A"
        adm_date = latest_adm.admission_date if latest_adm else None
        dis_date = latest_adm.discharge_date if latest_adm else None

        items.append({
            "id": pat.id,
            "patient_id": pat.patient_id,
            "name": pat.name,
            "age": pat.age,
            "gender": pat.gender,
            "blood_group": pat.blood_group,
            "contact": pat.contact,
            "address": pat.address,
            "emergency_contact": pat.emergency_contact,
            "medical_history": pat.medical_history,
            "allergies": pat.allergies,
            "diagnosis": diagnosis,
            "assigned_doctor": assigned_doctor,
            "room_number": room,
            "admission_date": str(adm_date) if adm_date else None,
            "discharge_date": str(dis_date) if dis_date else None,
            "status": current_status
        })

    return {
        "total": total_count,
        "page": page,
        "limit": limit,
        "total_pages": (total_count + limit - 1) // limit,
        "items": items
    }


@router.get("/{patient_id}")
def get_patient_profile(patient_id: int, db: Session = Depends(get_db)):
    """
    Retrieves full 360-degree patient profile including clinical history, admissions, and billings.
    """
    pat = db.query(Patient).filter(Patient.id == patient_id).first()
    if not pat:
        raise HTTPException(status_code=404, detail="Patient not found")

    admissions = db.query(Admission).filter(Admission.patient_id == pat.id).order_by(desc(Admission.id)).all()
    billings = db.query(Billing).filter(Billing.patient_id == pat.id).order_by(desc(Billing.id)).all()

    adm_list = []
    for a in admissions:
        adm_list.append({
            "id": a.id,
            "admission_id": a.admission_id,
            "admission_type": a.admission_type,
            "admission_date": str(a.admission_date),
            "discharge_date": str(a.discharge_date) if a.discharge_date else None,
            "diagnosis": a.diagnosis,
            "test_results": a.test_results,
            "medication": a.medication,
            "room_number": a.room_number,
            "status": a.status,
            "doctor_name": a.doctor.name if a.doctor else "On-Call Physician"
        })

    bill_list = []
    for b in billings:
        bill_list.append({
            "id": b.id,
            "invoice_id": b.invoice_id,
            "insurance_provider": b.insurance_provider,
            "billing_amount": b.billing_amount,
            "discount": b.discount,
            "tax": b.tax,
            "total_amount": b.total_amount,
            "payment_status": b.payment_status,
            "payment_date": str(b.payment_date) if b.payment_date else None
        })

    latest_adm = admissions[0] if admissions else None
    
    return {
        "id": pat.id,
        "patient_id": pat.patient_id,
        "name": pat.name,
        "age": pat.age,
        "gender": pat.gender,
        "blood_group": pat.blood_group,
        "contact": pat.contact,
        "address": pat.address,
        "emergency_contact": pat.emergency_contact,
        "medical_history": pat.medical_history,
        "allergies": pat.allergies,
        "created_at": str(pat.created_at),
        "current_status": latest_adm.status if latest_adm else "Discharged",
        "current_diagnosis": latest_adm.diagnosis if latest_adm else "N/A",
        "assigned_doctor": latest_adm.doctor.name if (latest_adm and latest_adm.doctor) else "Unassigned",
        "room_number": latest_adm.room_number if latest_adm else "N/A",
        "admission_date": str(latest_adm.admission_date) if latest_adm else None,
        "discharge_date": str(latest_adm.discharge_date) if (latest_adm and latest_adm.discharge_date) else None,
        "admissions": adm_list,
        "billings": bill_list
    }


@router.post("", status_code=201)
def create_patient(data: PatientCreate, db: Session = Depends(get_db)):
    """
    Registers a new patient and creates initial admission and billing records if specified.
    """
    count = db.query(Patient).count()
    new_pat_id = f"PAT-{2000 + count + 1}"

    patient = Patient(
        patient_id=new_pat_id,
        name=data.name.strip().title(),
        age=data.age,
        gender=data.gender,
        blood_group=data.blood_group,
        contact=data.contact or "+1 555-0199",
        address=data.address or "Clinical Facility Main",
        emergency_contact=data.emergency_contact or "+1 555-0190",
        medical_history=data.medical_history or "No significant past medical history.",
        allergies=data.allergies or "None reported"
    )
    db.add(patient)
    db.flush()

    # Create associated admission record if diagnosis is provided
    if data.diagnosis:
        adm_count = db.query(Admission).count()
        adm = Admission(
            admission_id=f"ADM-{6000 + adm_count + 1}",
            patient_id=patient.id,
            doctor_id=data.doctor_id,
            room_number=data.room_number or "GEN-101",
            bed_number="B-1",
            admission_type=data.admission_type or "Elective",
            admission_date=date.today(),
            discharge_date=None,
            diagnosis=data.diagnosis,
            test_results="Normal",
            medication="Initial observation protocol",
            status="Admitted"
        )
        db.add(adm)
        db.flush()

        # Update room occupied beds if assigned
        if data.room_number:
            rm = db.query(Room).filter(Room.room_number == data.room_number).first()
            if rm:
                rm.occupied_beds = min(rm.bed_count, rm.occupied_beds + 1)
                if rm.occupied_beds >= rm.bed_count:
                    rm.status = "Occupied"

        # Create billing invoice
        bill_amt = data.billing_amount if data.billing_amount and data.billing_amount > 0 else 5000.0
        tax = round(bill_amt * 0.08, 2)
        total = round(bill_amt + tax, 2)
        bill_count = db.query(Billing).count()
        db.add(Billing(
            invoice_id=f"INV-{9500 + bill_count + 1}",
            patient_id=patient.id,
            admission_id=adm.id,
            insurance_provider=data.insurance_provider or "None",
            billing_amount=bill_amt,
            discount=0.0,
            tax=tax,
            total_amount=total,
            payment_status="Pending"
        ))

    db.commit()
    db.refresh(patient)
    return {"message": "Patient created successfully", "id": patient.id, "patient_id": patient.patient_id}


@router.put("/{patient_id}")
def update_patient(patient_id: int, data: PatientUpdate, db: Session = Depends(get_db)):
    """
    Updates patient demographics and clinical records.
    """
    pat = db.query(Patient).filter(Patient.id == patient_id).first()
    if not pat:
        raise HTTPException(status_code=404, detail="Patient not found")

    update_dict = data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        if value is not None:
            if key == "name":
                setattr(pat, key, value.strip().title())
            else:
                setattr(pat, key, value)

    db.commit()
    db.refresh(pat)
    return {"message": "Patient information updated successfully", "id": pat.id}


@router.delete("/{patient_id}")
def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    """
    Deletes patient record and cascades all linked admissions, appointments, and bills.
    """
    pat = db.query(Patient).filter(Patient.id == patient_id).first()
    if not pat:
        raise HTTPException(status_code=404, detail="Patient not found")

    db.delete(pat)
    db.commit()
    return {"message": "Patient record deleted successfully"}
