# ==========================================
# HEALTHCARE MANAGEMENT DASHBOARD
# Stage 3: Loading Healthcare Dataset
# ==========================================

import pandas as pd
import numpy as np

# Step 1: Load dataset
df = pd.read_csv("Dataset/healthcare_dataset.csv")

# Step 2: Display first 5 records
print("\n========== FIRST 5 PATIENT RECORDS ==========")
print(df.head())

# Step 3: Display dataset information
print("\n========== DATASET INFORMATION ==========")
print(df.info())

# Step 4: Display number of rows and columns
print("\n========== DATASET SIZE ==========")
print("Total Rows:", df.shape[0])
print("Total Columns:", df.shape[1])

# Step 5: Display column names
print("\n========== COLUMN NAMES ==========")
print(df.columns.tolist())

# Step 6: Check missing values
print("\n========== MISSING VALUES ==========")
print(df.isnull().sum())

# Step 7: Check duplicate records
print("\n========== DUPLICATE RECORDS ==========")
print("Total Duplicates:", df.duplicated().sum())

# Step 8: Statistical summary
print("\n========== STATISTICAL SUMMARY ==========")
print(df.describe(include="all"))

print("\nDataset loaded successfully!")