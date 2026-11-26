# ==========================================
# HEALTHCARE MANAGEMENT DASHBOARD
# STAGE 4: DATA CLEANING
# ==========================================

import pandas as pd
import numpy as np

# STEP 1: Load original dataset

df = pd.read_csv("Dataset/healthcare_dataset.csv")

print("Original Dataset Shape:", df.shape)


# STEP 2: Remove unnecessary spaces

for col in df.select_dtypes(include="object").columns:
    df[col] = df[col].str.strip()


# STEP 3: Remove duplicate records

duplicates = df.duplicated().sum()

print("\nDuplicate Records:", duplicates)

df = df.drop_duplicates()


# STEP 4: Handle missing values

print("\nMissing Values Before Cleaning:")
print(df.isnull().sum())

# Remove rows missing essential information
essential_columns = [
    "Age",
    "Gender",
    "Date of Admission",
    "Discharge Date",
    "Billing Amount"
]

df = df.dropna(subset=essential_columns)


# STEP 5: Correct data types

df["Age"] = pd.to_numeric(df["Age"], errors="coerce")

df["Billing Amount"] = pd.to_numeric(
    df["Billing Amount"], errors="coerce"
)

df["Date of Admission"] = pd.to_datetime(
    df["Date of Admission"], errors="coerce"
)

df["Discharge Date"] = pd.to_datetime(
    df["Discharge Date"], errors="coerce"
)


# STEP 6: Remove invalid records

df = df.dropna(
    subset=[
        "Age",
        "Billing Amount",
        "Date of Admission",
        "Discharge Date"
    ]
)

# Age validation
df = df[(df["Age"] >= 0) & (df["Age"] <= 120)]

# Billing validation
df = df[df["Billing Amount"] >= 0]

# Date validation
df = df[
    df["Discharge Date"] >= df["Date of Admission"]
]


# STEP 7: Create hospital stay duration

df["Length of Stay"] = (
    df["Discharge Date"] - df["Date of Admission"]
).dt.days

print("\nLength of Stay Column Created!")


# STEP 8: Create additional date columns

df["Admission Year"] = df["Date of Admission"].dt.year

df["Admission Month"] = df["Date of Admission"].dt.month_name()

df["Admission Month Number"] = (
    df["Date of Admission"].dt.month
)


# STEP 9: Check final missing values

print("\nMissing Values After Cleaning:")
print(df.isnull().sum())


# STEP 10: Display cleaned dataset

print("\nCleaned Dataset Information:")
print(df.info())

print("\nCleaned Dataset Shape:")
print(df.shape)


# STEP 11: Save cleaned dataset

df.to_csv(
    "Dataset/healthcare_cleaned.csv",
    index=False
)

print("\n===================================")
print("DATA CLEANING COMPLETED SUCCESSFULLY")
print("===================================")

print("Cleaned dataset saved successfully!")