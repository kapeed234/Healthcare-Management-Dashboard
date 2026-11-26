import os
import random
from datetime import datetime, date, timedelta
import pandas as pd
from sqlalchemy.orm import Session
from backend.database import engine, Base
from backend.models import Department, Doctor, Nurse, Patient, Room, Admission, Appointment, Billing
from backend.config import CLEANED_DATASET_PATH

def init_db(db: Session, max_records_to_seed: int = 1500):
    """
    Creates tables and seeds initial hospital data and records from healthcare_cleaned.csv.
    """
    Base.metadata.create_all(bind=engine)

    # 1. Seed Departments if empty
    if db.query(Department).count() == 0:
        dept_data = [
            ("Cardiology", "CARD", "Dr. Robert Vance", 3, "Cardiovascular health, heart surgery, and preventive cardiology."),
            ("Neurology", "NEUR", "Dr. Evelyn Martinez", 4, "Brain, spine, and central nervous system disorders."),
            ("Oncology", "ONC", "Dr. Sarah Jenkins", 5, "Cancer diagnostics, chemotherapy, and surgical oncology."),
            ("Orthopedics", "ORTH", "Dr. Michael Chen", 2, "Musculoskeletal trauma, spine surgery, and joint replacement."),
            ("Pediatrics", "PED", "Dr. Lisa Taylor", 1, "Comprehensive pediatric healthcare and neonatal care."),
            ("General Medicine", "GMED", "Dr. David Wilson", 2, "Internal medicine, chronic illness, and outpatient diagnostics."),
            ("Emergency & Trauma", "EMRG", "Dr. Marcus Brody", 1, "Level-1 emergency triage, critical care, and resuscitation."),
        ]
        for name, code, head, floor, desc in dept_data:
            db.add(Department(name=name, code=code, head_doctor=head, floor=floor, description=desc))
        db.commit()

    # 2. Seed Doctors if empty
    departments = {d.name: d.id for d in db.query(Department).all()}
    if db.query(Doctor).count() == 0:
        doctors_data = [
            ("DOC-101", "Dr. Robert Vance", "Cardiologist", departments.get("Cardiology"), "robert.vance@hospital.org", "+1 555-0101", 18, 200.0, 4.95, "On Duty"),
            ("DOC-102", "Dr. Evelyn Martinez", "Neurologist", departments.get("Neurology"), "evelyn.martinez@hospital.org", "+1 555-0102", 15, 220.0, 4.90, "In Surgery"),
            ("DOC-103", "Dr. Sarah Jenkins", "Oncologist", departments.get("Oncology"), "sarah.jenkins@hospital.org", "+1 555-0103", 14, 250.0, 4.88, "On Duty"),
            ("DOC-104", "Dr. Michael Chen", "Orthopedic Surgeon", departments.get("Orthopedics"), "michael.chen@hospital.org", "+1 555-0104", 12, 190.0, 4.82, "On Call"),
            ("DOC-105", "Dr. Lisa Taylor", "Pediatrician", departments.get("Pediatrics"), "lisa.taylor@hospital.org", "+1 555-0105", 9, 150.0, 4.92, "On Duty"),
            ("DOC-106", "Dr. David Wilson", "Internal Medicine", departments.get("General Medicine"), "david.wilson@hospital.org", "+1 555-0106", 20, 160.0, 4.78, "On Duty"),
            ("DOC-107", "Dr. Marcus Brody", "Emergency Physician", departments.get("Emergency & Trauma"), "marcus.brody@hospital.org", "+1 555-0107", 16, 180.0, 4.89, "On Duty"),
            ("DOC-108", "Dr. Amanda Foster", "Endocrinologist", departments.get("General Medicine"), "amanda.foster@hospital.org", "+1 555-0108", 8, 175.0, 4.85, "Off Duty"),
            ("DOC-109", "Dr. James Harrison", "Pulmonologist", departments.get("General Medicine"), "james.harrison@hospital.org", "+1 555-0109", 11, 185.0, 4.81, "On Call"),
            ("DOC-110", "Dr. Elena Rostova", "Cardiovascular Surgeon", departments.get("Cardiology"), "elena.rostova@hospital.org", "+1 555-0110", 17, 240.0, 4.94, "In Surgery")
        ]
        for d_id, name, spec, dept_id, email, phone, exp, fee, rating, status in doctors_data:
            db.add(Doctor(
                doctor_id=d_id, name=name, specialization=spec, department_id=dept_id,
                email=email, phone=phone, experience_years=exp, consultation_fee=fee,
                rating=rating, status=status
            ))
        db.commit()

    # 3. Seed Nurses if empty
    if db.query(Nurse).count() == 0:
        nurses_data = [
            ("NUR-201", "Clara Oswald, RN", departments.get("Cardiology"), "Morning", "+1 555-0201", "On Duty"),
            ("NUR-202", "Donna Noble, BSN", departments.get("Neurology"), "Evening", "+1 555-0202", "On Duty"),
            ("NUR-203", "Martha Jones, NP", departments.get("Emergency & Trauma"), "Night", "+1 555-0203", "On Duty"),
            ("NUR-204", "Rose Tyler, RN", departments.get("Oncology"), "Morning", "+1 555-0204", "On Duty"),
            ("NUR-205", "Amy Pond, RN", departments.get("Pediatrics"), "Evening", "+1 555-0205", "Off Duty"),
            ("NUR-206", "Rory Williams, BSN", departments.get("Orthopedics"), "Morning", "+1 555-0206", "On Duty"),
            ("NUR-207", "Bill Potts, RN", departments.get("General Medicine"), "Night", "+1 555-0207", "On Duty"),
            ("NUR-208", "Grace Holloway, CNS", departments.get("Emergency & Trauma"), "Morning", "+1 555-0208", "On Duty")
        ]
        for n_id, name, dept_id, shift, contact, status in nurses_data:
            db.add(Nurse(nurse_id=n_id, name=name, department_id=dept_id, shift=shift, contact=contact, status=status))
        db.commit()

    # 4. Seed Rooms if empty
    if db.query(Room).count() == 0:
        rooms_data = [
            ("ICU-101", "ICU", 1, 2, 2, 1200.0, "Occupied"),
            ("ICU-102", "ICU", 1, 2, 1, 1200.0, "Available"),
            ("CCU-201", "CCU", 2, 2, 0, 1100.0, "Available"),
            ("GEN-301", "General Ward", 3, 4, 3, 400.0, "Available"),
            ("GEN-302", "General Ward", 3, 4, 4, 400.0, "Occupied"),
            ("GEN-303", "General Ward", 3, 4, 1, 400.0, "Available"),
            ("PVT-401", "Private Suite", 4, 1, 1, 850.0, "Occupied"),
            ("PVT-402", "Private Suite", 4, 1, 0, 850.0, "Available"),
            ("PVT-403", "Private Suite", 4, 1, 0, 850.0, "Maintenance"),
            ("SEMI-501", "Semi-Private", 5, 2, 1, 600.0, "Available"),
            ("SEMI-502", "Semi-Private", 5, 2, 2, 600.0, "Occupied")
        ]
        for r_num, ward, floor, beds, occ, rate, status in rooms_data:
            db.add(Room(
                room_number=r_num, ward_type=ward, floor=floor, bed_count=beds,
                occupied_beds=occ, daily_rate=rate, status=status
            ))
        db.commit()

    # 5. Seed Patients, Admissions, and Billing from Dataset if empty
    if db.query(Patient).count() == 0 and os.path.exists(CLEANED_DATASET_PATH):
        print(f"Seeding hospital database from {CLEANED_DATASET_PATH}...")
        df = pd.read_csv(CLEANED_DATASET_PATH, nrows=max_records_to_seed)
        
        all_doctors = db.query(Doctor).all()
        doc_count = len(all_doctors)
        
        patients_to_insert = []
        admissions_to_insert = []
        billings_to_insert = []
        
        for idx, row in df.iterrows():
            pat_id = f"PAT-{1000 + idx}"
            # Standardize capitalized names (e.g., 'Bobby JacksOn' -> 'Bobby Jackson')
            raw_name = str(row.get("Name", "Unknown")).title()
            age = int(row.get("Age", 45))
            gender = str(row.get("Gender", "Other"))
            blood = str(row.get("Blood Type", "O+"))
            med_condition = str(row.get("Medical Condition", "Hypertension"))
            adm_type = str(row.get("Admission Type", "Emergency"))
            test_res = str(row.get("Test Results", "Normal"))
            medication = str(row.get("Medication", "Standard Care"))
            insurance = str(row.get("Insurance Provider", "Medicare"))
            billing_amt = float(row.get("Billing Amount", 15000.0))
            room_no = str(row.get("Room Number", f"GEN-{100 + (idx % 20)}"))
            
            # Format dates safely
            adm_date_str = str(row.get("Date of Admission", "2024-01-01"))[:10]
            dis_date_str = str(row.get("Discharge Date", "2024-01-05"))[:10]
            try:
                adm_date = datetime.strptime(adm_date_str, "%Y-%m-%d").date()
            except Exception:
                adm_date = date.today() - timedelta(days=10)
                
            try:
                dis_date = datetime.strptime(dis_date_str, "%Y-%m-%d").date()
            except Exception:
                dis_date = adm_date + timedelta(days=4)

            # Assign a doctor
            doc = all_doctors[idx % doc_count] if doc_count > 0 else None
            
            # Decide realistic clinical status
            if idx % 12 == 0:
                pat_status = "Admitted"
                actual_dis_date = None
            elif idx % 25 == 0:
                pat_status = "Critical"
                actual_dis_date = None
            elif idx % 30 == 0:
                pat_status = "Observation"
                actual_dis_date = None
            else:
                pat_status = "Discharged"
                actual_dis_date = dis_date

            patient = Patient(
                patient_id=pat_id,
                name=raw_name,
                age=age,
                gender=gender,
                blood_group=blood,
                contact=f"+1 555-0{random.randint(100, 999)}",
                address=f"{random.randint(10, 999)} Metro Blvd, Cityville",
                emergency_contact=f"+1 555-0{random.randint(100, 999)}",
                medical_history=f"Prior diagnosis of {med_condition}. Monitored regularly.",
                allergies="None reported" if idx % 3 != 0 else "Penicillin, Sulfa"
            )
            db.add(patient)
            db.flush()  # to obtain patient.id
            
            adm = Admission(
                admission_id=f"ADM-{5000 + idx}",
                patient_id=patient.id,
                doctor_id=doc.id if doc else None,
                room_number=room_no,
                bed_number=f"B-{1 + (idx % 4)}",
                admission_type=adm_type,
                admission_date=adm_date,
                discharge_date=actual_dis_date,
                diagnosis=med_condition,
                test_results=test_res,
                medication=medication,
                status=pat_status
            )
            db.add(adm)
            db.flush()

            # Create billing record
            discount = round(billing_amt * 0.05, 2) if idx % 4 == 0 else 0.0
            tax = round(billing_amt * 0.08, 2)
            total = round(billing_amt - discount + tax, 2)
            pay_status = "Paid" if pat_status == "Discharged" else ("Claimed" if idx % 2 == 0 else "Pending")
            
            db.add(Billing(
                invoice_id=f"INV-{9000 + idx}",
                patient_id=patient.id,
                admission_id=adm.id,
                insurance_provider=insurance,
                billing_amount=billing_amt,
                discount=discount,
                tax=tax,
                total_amount=total,
                payment_status=pay_status,
                payment_date=dis_date if pay_status == "Paid" else None
            ))

        db.commit()
        print(f"Successfully seeded {len(df)} patient records with admissions and billings!")

    # 6. Seed Sample Appointments if empty
    if db.query(Appointment).count() == 0:
        sample_patients = db.query(Patient).limit(20).all()
        sample_doctors = db.query(Doctor).all()
        time_slots = ["09:00 AM", "10:30 AM", "11:15 AM", "01:30 PM", "02:45 PM", "04:00 PM"]
        priorities = ["Routine", "Urgent", "Emergency"]
        reasons = [
            "Follow-up cardiovascular evaluation",
            "Routine annual physical checkup",
            "Chronic migraines and neurological assessment",
            "Chemotherapy cycle consultation",
            "Post-surgery joint mobility check",
            "Pediatric immunization and growth review",
            "Respiratory shortness of breath follow-up"
        ]
        
        for i, pat in enumerate(sample_patients):
            doc = sample_doctors[i % len(sample_doctors)]
            apt_date = date.today() + timedelta(days=(i % 7) - 2)
            apt_status = "Completed" if apt_date < date.today() else ("Scheduled" if i % 4 != 0 else "In-Progress")
            
            db.add(Appointment(
                appointment_id=f"APT-{7000 + i}",
                patient_id=pat.id,
                doctor_id=doc.id,
                department_id=doc.department_id,
                appointment_date=apt_date,
                time_slot=time_slots[i % len(time_slots)],
                reason=reasons[i % len(reasons)],
                priority=priorities[i % len(priorities)],
                status=apt_status,
                notes="Patient requested morning slot. Bring latest test results."
            ))
        db.commit()
