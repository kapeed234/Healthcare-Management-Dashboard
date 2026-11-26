-- ========================================================
-- HEALTHCARE MANAGEMENT & ANALYTICS DASHBOARD
-- Relational Database Schema (MySQL 8.0+ / ANSI SQL)
-- ========================================================

CREATE DATABASE IF NOT EXISTS healthcare_db;
USE healthcare_db;

-- 1. DEPARTMENTS TABLE
CREATE TABLE IF NOT EXISTS departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    head_doctor VARCHAR(100),
    floor INT DEFAULT 1,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. DOCTORS TABLE
CREATE TABLE IF NOT EXISTS doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_id VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    specialization VARCHAR(100) NOT NULL,
    department_id INT,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(30),
    experience_years INT DEFAULT 1,
    consultation_fee DECIMAL(10,2) DEFAULT 150.00,
    rating DECIMAL(3,2) DEFAULT 4.80,
    status ENUM('On Duty', 'In Surgery', 'Off Duty', 'On Call') DEFAULT 'On Duty',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    INDEX idx_doc_dept (department_id),
    INDEX idx_doc_status (status)
) ENGINE=InnoDB;

-- 3. NURSES TABLE
CREATE TABLE IF NOT EXISTS nurses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nurse_id VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    department_id INT,
    shift ENUM('Morning', 'Evening', 'Night') DEFAULT 'Morning',
    contact VARCHAR(30),
    status ENUM('On Duty', 'Off Duty') DEFAULT 'On Duty',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    INDEX idx_nurse_dept (department_id)
) ENGINE=InnoDB;

-- 4. PATIENTS TABLE
CREATE TABLE IF NOT EXISTS patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    contact VARCHAR(30),
    address VARCHAR(255),
    emergency_contact VARCHAR(100),
    medical_history TEXT,
    allergies VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_pat_name (name),
    INDEX idx_pat_blood (blood_group)
) ENGINE=InnoDB;

-- 5. ROOMS & BEDS TABLE
CREATE TABLE IF NOT EXISTS rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(20) NOT NULL UNIQUE,
    ward_type ENUM('ICU', 'General Ward', 'Private Suite', 'Semi-Private', 'CCU') NOT NULL,
    floor INT DEFAULT 1,
    bed_count INT DEFAULT 1,
    occupied_beds INT DEFAULT 0,
    daily_rate DECIMAL(10,2) DEFAULT 500.00,
    status ENUM('Available', 'Occupied', 'Maintenance') DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_room_status (status),
    INDEX idx_room_ward (ward_type)
) ENGINE=InnoDB;

-- 6. ADMISSIONS TABLE
CREATE TABLE IF NOT EXISTS admissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admission_id VARCHAR(50) NOT NULL UNIQUE,
    patient_id INT NOT NULL,
    doctor_id INT,
    room_number VARCHAR(20),
    bed_number VARCHAR(10),
    admission_type ENUM('Emergency', 'Elective', 'Urgent') NOT NULL,
    admission_date DATE NOT NULL,
    discharge_date DATE,
    diagnosis VARCHAR(150) NOT NULL,
    test_results ENUM('Normal', 'Abnormal', 'Inconclusive') DEFAULT 'Normal',
    medication VARCHAR(255),
    status ENUM('Admitted', 'Discharged', 'Critical', 'Observation') DEFAULT 'Admitted',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL,
    INDEX idx_adm_patient (patient_id),
    INDEX idx_adm_doctor (doctor_id),
    INDEX idx_adm_date (admission_date),
    INDEX idx_adm_status (status)
) ENGINE=InnoDB;

-- 7. APPOINTMENTS TABLE
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id VARCHAR(50) NOT NULL UNIQUE,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    department_id INT,
    appointment_date DATE NOT NULL,
    time_slot VARCHAR(20) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    priority ENUM('Routine', 'Urgent', 'Emergency') DEFAULT 'Routine',
    status ENUM('Scheduled', 'Completed', 'Cancelled', 'In-Progress') DEFAULT 'Scheduled',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    INDEX idx_apt_patient (patient_id),
    INDEX idx_apt_doctor (doctor_id),
    INDEX idx_apt_date (appointment_date),
    INDEX idx_apt_status (status)
) ENGINE=InnoDB;

-- 8. BILLING & INVOICES TABLE
CREATE TABLE IF NOT EXISTS billing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id VARCHAR(50) NOT NULL UNIQUE,
    patient_id INT NOT NULL,
    admission_id INT,
    insurance_provider VARCHAR(100) DEFAULT 'None',
    billing_amount DECIMAL(12,2) NOT NULL,
    discount DECIMAL(10,2) DEFAULT 0.00,
    tax DECIMAL(10,2) DEFAULT 0.00,
    total_amount DECIMAL(12,2) NOT NULL,
    payment_status ENUM('Paid', 'Pending', 'Claimed') DEFAULT 'Pending',
    payment_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL,
    INDEX idx_bill_patient (patient_id),
    INDEX idx_bill_insurance (insurance_provider),
    INDEX idx_bill_status (payment_status)
) ENGINE=InnoDB;

-- ========================================================
-- REUSABLE ANALYTICS VIEWS
-- ========================================================

-- Executive KPI Summary View
CREATE OR REPLACE VIEW v_executive_kpis AS
SELECT
    (SELECT COUNT(*) FROM patients) AS total_patients,
    (SELECT COUNT(*) FROM doctors) AS total_doctors,
    (SELECT COUNT(*) FROM nurses) AS total_nurses,
    (SELECT COUNT(*) FROM appointments) AS total_appointments,
    (SELECT COUNT(*) FROM admissions WHERE status = 'Admitted' OR status = 'Critical' OR status = 'Observation') AS total_active_admissions,
    (SELECT COUNT(*) FROM admissions WHERE status = 'Discharged') AS total_discharges,
    (SELECT COALESCE(SUM(total_amount), 0) FROM billing) AS total_revenue,
    (SELECT COALESCE(ROUND(AVG(rating), 2), 4.85) FROM doctors) AS avg_patient_satisfaction;

-- Doctor Performance View
CREATE OR REPLACE VIEW v_doctor_workload AS
SELECT 
    d.id,
    d.doctor_id,
    d.name AS doctor_name,
    d.specialization,
    dep.name AS department_name,
    d.status,
    d.rating,
    COUNT(DISTINCT a.id) AS total_admissions_managed,
    COUNT(DISTINCT apt.id) AS total_appointments
FROM doctors d
LEFT JOIN departments dep ON d.department_id = dep.id
LEFT JOIN admissions a ON d.id = a.doctor_id
LEFT JOIN appointments apt ON d.id = apt.doctor_id
GROUP BY d.id, d.doctor_id, d.name, d.specialization, dep.name, d.status, d.rating;
