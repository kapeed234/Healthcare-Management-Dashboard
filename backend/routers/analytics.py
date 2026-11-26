import os
from pathlib import Path
from fastapi import APIRouter
from backend.services.analytics_service import (
    get_monthly_admissions_trend,
    get_medical_conditions_stats,
    get_age_and_gender_distribution,
    get_insurance_provider_stats,
    get_admission_type_stats,
    get_test_results_stats,
    generate_static_seaborn_charts
)
from backend.config import SCREENSHOTS_DIR

router = APIRouter(prefix="/analytics", tags=["Healthcare Data Analytics"])

@router.get("/monthly-admissions")
def monthly_admissions():
    """Monthly patient admissions and hospital revenue trends."""
    return get_monthly_admissions_trend()

@router.get("/medical-conditions")
def medical_conditions():
    """Medical conditions volume, stay duration, and financial metrics."""
    return get_medical_conditions_stats()

@router.get("/demographics")
def demographics():
    """Age bracket and gender cross-tabulation."""
    return get_age_and_gender_distribution()

@router.get("/insurance")
def insurance():
    """Insurance coverage, claims, and gross revenue breakdown."""
    return get_insurance_provider_stats()

@router.get("/admission-types")
def admission_types():
    """Emergency vs Elective vs Urgent admission proportions."""
    return get_admission_type_stats()

@router.get("/test-results")
def test_results():
    """Diagnostic laboratory test result distributions."""
    return get_test_results_stats()

@router.post("/generate-seaborn-charts")
def generate_charts():
    """Triggers generation of publication-ready Matplotlib & Seaborn static charts."""
    return generate_static_seaborn_charts()

@router.get("/static-charts")
def list_static_charts():
    """Returns available static analytical charts with URLs."""
    if not SCREENSHOTS_DIR.exists():
        return []
    charts = []
    titles = {
        "medical_condition.png": "Medical Condition Distribution (Seaborn Bar)",
        "gender_distribution.png": "Gender Distribution (Matplotlib Donut)",
        "insurance_billing.png": "Insurance Billed Revenue (Matplotlib Bar)",
        "admission_type.png": "Intake Category Breakdown (Seaborn Count)",
        "monthly_admissions.png": "Monthly Admissions Over Time (Line Plot)",
        "age_group.png": "Age Bracket Demographics (Seaborn Bar)",
        "length_of_stay_distribution.png": "Length of Stay Distribution (KDE Histogram)"
    }
    for file in sorted(SCREENSHOTS_DIR.glob("*.png")):
        charts.append({
            "filename": file.name,
            "title": titles.get(file.name, file.name.replace("_", " ").replace(".png", "").title()),
            "url": f"/screenshots/{file.name}"
        })
    return charts
