
# ==========================================
# HEALTHCARE MANAGEMENT DASHBOARD
# STAGE 5: EXPLORATORY DATA ANALYSIS
# ==========================================

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Set chart appearance
sns.set_theme(style="whitegrid")

# STEP 1: Load cleaned dataset

df = pd.read_csv("Dataset/healthcare_cleaned.csv")

df["Date of Admission"] = pd.to_datetime(
    df["Date of Admission"]
)

print("\n========== DATASET OVERVIEW ==========")

print("Total Patients:", len(df))

print("\nDataset Columns:")
print(df.columns.tolist())


# STEP 2: Medical Condition Analysis

print("\n========== MEDICAL CONDITION ANALYSIS ==========")

print(df["Medical Condition"].value_counts())

plt.figure(figsize=(10, 5))

sns.countplot(
    data=df,
    y="Medical Condition",
    order=df["Medical Condition"].value_counts().index
)

plt.title("Patients by Medical Condition")
plt.xlabel("Number of Patients")
plt.ylabel("Medical Condition")

plt.tight_layout()
plt.savefig("Screenshots/medical_condition.png")
plt.close()


# STEP 3: Gender Analysis

print("\n========== GENDER ANALYSIS ==========")

print(df["Gender"].value_counts())

plt.figure(figsize=(7, 5))

df["Gender"].value_counts().plot(
    kind="pie",
    autopct="%1.1f%%",
    startangle=90
)

plt.title("Patient Gender Distribution")
plt.ylabel("")

plt.tight_layout()
plt.savefig("Screenshots/gender_distribution.png")
plt.close()


# STEP 4: Age Group Analysis

print("\n========== AGE ANALYSIS ==========")

df["Age Group"] = pd.cut(
    df["Age"],
    bins=[-1, 17, 35, 50, 65, 120],
    labels=[
        "0-17",
        "18-35",
        "36-50",
        "51-65",
        "Above 65"
    ]
)

print(df["Age Group"].value_counts().sort_index())

plt.figure(figsize=(9, 5))

sns.countplot(
    data=df,
    x="Age Group",
    order=[
        "0-17",
        "18-35",
        "36-50",
        "51-65",
        "Above 65"
    ]
)

plt.title("Patient Distribution by Age Group")
plt.xlabel("Age Group")
plt.ylabel("Number of Patients")

plt.tight_layout()
plt.savefig("Screenshots/age_group.png")
plt.close()


# STEP 5: Admission Type Analysis

print("\n========== ADMISSION TYPE ANALYSIS ==========")

print(df["Admission Type"].value_counts())

plt.figure(figsize=(8, 5))

sns.countplot(
    data=df,
    x="Admission Type",
    order=df["Admission Type"].value_counts().index
)

plt.title("Patients by Admission Type")
plt.xlabel("Admission Type")
plt.ylabel("Number of Patients")

plt.tight_layout()
plt.savefig("Screenshots/admission_type.png")
plt.close()


# STEP 6: Insurance Provider Analysis

print("\n========== INSURANCE ANALYSIS ==========")

insurance = df.groupby(
    "Insurance Provider"
)["Billing Amount"].sum().sort_values(ascending=False)

print(insurance)

plt.figure(figsize=(10, 5))

insurance.plot(kind="bar")

plt.title("Total Billing by Insurance Provider")
plt.xlabel("Insurance Provider")
plt.ylabel("Total Billing Amount")

plt.xticks(rotation=30)

plt.tight_layout()
plt.savefig("Screenshots/insurance_billing.png")
plt.close()


# STEP 7: Monthly Admission Analysis

print("\n========== MONTHLY ADMISSIONS ==========")

monthly_admissions = (
    df.set_index("Date of Admission")
    .resample("MS")
    .size()
)

print(monthly_admissions)

plt.figure(figsize=(12, 5))

monthly_admissions.plot(kind="line", marker="o")

plt.title("Monthly Hospital Admissions")
plt.xlabel("Month")
plt.ylabel("Number of Admissions")

plt.tight_layout()
plt.savefig("Screenshots/monthly_admissions.png")
plt.close()


# STEP 8: Hospital Stay Analysis

print("\n========== HOSPITAL STAY ANALYSIS ==========")

print("Average Length of Stay:",
      round(df["Length of Stay"].mean(), 2), "days")

print("Maximum Length of Stay:",
      df["Length of Stay"].max(), "days")

print("Minimum Length of Stay:",
      df["Length of Stay"].min(), "days")


# STEP 9: Financial Analysis

print("\n========== FINANCIAL ANALYSIS ==========")

print("Total Billing:",
      round(df["Billing Amount"].sum(), 2))

print("Average Billing:",
      round(df["Billing Amount"].mean(), 2))

print("Highest Billing:",
      round(df["Billing Amount"].max(), 2))

print("Lowest Billing:",
      round(df["Billing Amount"].min(), 2))


# STEP 10: Save analysis results

df.to_csv(
    "Dataset/healthcare_analyzed.csv",
    index=False
)

print("\n==========================================")
print("EXPLORATORY DATA ANALYSIS COMPLETED!")
print("==========================================")

print("All charts saved in Screenshots folder.")
