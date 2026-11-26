from typing import Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, func, or_
from backend.database import get_db
from backend.models import Billing, Patient, Admission

router = APIRouter(prefix="/billing", tags=["Billing & Revenue Management"])

@router.get("")
def list_billings(
    search: Optional[str] = None,
    status: Optional[str] = None,
    insurance: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(25, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Lists invoices with search, filter by insurance and payment status."""
    query = db.query(Billing)

    if status and status != "All":
        query = query.filter(Billing.payment_status == status)

    if insurance and insurance != "All":
        query = query.filter(Billing.insurance_provider == insurance)

    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.join(Patient).filter(
            or_(
                Billing.invoice_id.ilike(search_fmt),
                Billing.insurance_provider.ilike(search_fmt),
                Patient.name.ilike(search_fmt),
                Patient.patient_id.ilike(search_fmt)
            )
        )

    total_count = query.count()
    offset = (page - 1) * limit
    billings = query.order_by(desc(Billing.id)).offset(offset).limit(limit).all()

    items = []
    for b in billings:
        pat = b.patient
        adm = b.admission
        items.append({
            "id": b.id,
            "invoice_id": b.invoice_id,
            "patient_id": pat.id if pat else None,
            "patient_code": pat.patient_id if pat else "N/A",
            "patient_name": pat.name if pat else "Unknown",
            "diagnosis": adm.diagnosis if adm else "Clinical Care",
            "insurance_provider": b.insurance_provider,
            "billing_amount": b.billing_amount,
            "discount": b.discount,
            "tax": b.tax,
            "total_amount": b.total_amount,
            "payment_status": b.payment_status,
            "payment_date": str(b.payment_date) if b.payment_date else None,
            "created_at": str(b.created_at)
        })

    return {
        "total": total_count,
        "page": page,
        "limit": limit,
        "total_pages": (total_count + limit - 1) // limit,
        "items": items
    }


@router.get("/summary")
def get_revenue_summary(db: Session = Depends(get_db)):
    """Computes total gross revenue, collected revenue, pending amount, and insurance claim volume."""
    total_rev = db.query(func.sum(Billing.total_amount)).scalar() or 0.0
    paid_rev = db.query(func.sum(Billing.total_amount)).filter(Billing.payment_status == "Paid").scalar() or 0.0
    pending_rev = db.query(func.sum(Billing.total_amount)).filter(Billing.payment_status == "Pending").scalar() or 0.0
    claimed_rev = db.query(func.sum(Billing.total_amount)).filter(Billing.payment_status == "Claimed").scalar() or 0.0

    return {
        "total_revenue": round(total_rev, 2),
        "paid_revenue": round(paid_rev, 2),
        "pending_revenue": round(pending_rev, 2),
        "claimed_revenue": round(claimed_rev, 2),
        "collection_rate_pct": round((paid_rev / total_rev) * 100, 1) if total_rev > 0 else 0
    }


@router.patch("/{billing_id}/status")
def update_payment_status(billing_id: int, status: str = Query(...), db: Session = Depends(get_db)):
    """Updates invoice payment status (Paid, Pending, Claimed)."""
    valid = ["Paid", "Pending", "Claimed"]
    if status not in valid:
        raise HTTPException(status_code=400, detail=f"Status must be one of {valid}")

    bill = db.query(Billing).filter(Billing.id == billing_id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Invoice record not found")

    bill.payment_status = status
    if status == "Paid":
        bill.payment_date = date.today()

    db.commit()
    return {"message": f"Invoice {bill.invoice_id} status updated to {status}", "id": bill.id}
