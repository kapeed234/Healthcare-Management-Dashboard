-- ========================================================
-- HEALTHCARE MANAGEMENT & ANALYTICS DASHBOARD
-- Foundation Seed Data (Departments, Doctors, Nurses, Rooms)
-- ========================================================

USE healthcare_db;

-- 1. SEED DEPARTMENTS
INSERT INTO departments (name, code, head_doctor, floor, description) VALUES
('Cardiology', 'CARD', 'Dr. Robert Vance', 3, 'Specialized in cardiovascular diseases, heart surgery, and preventive cardiology.'),
('Neurology', 'NEUR', 'Dr. Evelyn Martinez', 4, 'Comprehensive brain, spine, and nervous system disorders care.'),
('Oncology', 'ONC', 'Dr. Sarah Jenkins', 5, 'Cancer diagnostics, chemotherapy, radiation therapy, and surgical oncology.'),
('Orthopedics', 'ORTH', 'Dr. Michael Chen', 2, 'Musculoskeletal system, joint replacement, sports injuries, and trauma.'),
('Pediatrics', 'PED', 'Dr. Lisa Taylor', 1, 'Medical care for infants, children, and adolescents with pediatric ICU.'),
('General Medicine', 'GMED', 'Dr. David Wilson', 2, 'Comprehensive outpatient, chronic disease management, and internal medicine.'),
('Emergency & Trauma', 'EMRG', 'Dr. Marcus Brody', 1, '24/7 Level-1 trauma, acute critical care, and rapid resuscitation.');

-- 2. SEED DOCTORS
INSERT INTO doctors (doctor_id, name, specialization, department_id, email, phone, experience_years, consultation_fee, rating, status) VALUES
('DOC-101', 'Dr. Robert Vance', 'Cardiologist', 1, 'robert.vance@hospital.org', '+1 555-0101', 18, 200.00, 4.95, 'On Duty'),
('DOC-102', 'Dr. Evelyn Martinez', 'Neurologist', 2, 'evelyn.martinez@hospital.org', '+1 555-0102', 15, 220.00, 4.90, 'In Surgery'),
('DOC-103', 'Dr. Sarah Jenkins', 'Oncologist', 3, 'sarah.jenkins@hospital.org', '+1 555-0103', 14, 250.00, 4.88, 'On Duty'),
('DOC-104', 'Dr. Michael Chen', 'Orthopedic Surgeon', 4, 'michael.chen@hospital.org', '+1 555-0104', 12, 190.00, 4.82, 'On Call'),
('DOC-105', 'Dr. Lisa Taylor', 'Pediatrician', 5, 'lisa.taylor@hospital.org', '+1 555-0105', 9, 150.00, 4.92, 'On Duty'),
('DOC-106', 'Dr. David Wilson', 'Internal Medicine', 6, 'david.wilson@hospital.org', '+1 555-0106', 20, 160.00, 4.78, 'On Duty'),
('DOC-107', 'Dr. Marcus Brody', 'Emergency Physician', 7, 'marcus.brody@hospital.org', '+1 555-0107', 16, 180.00, 4.89, 'On Duty'),
('DOC-108', 'Dr. Amanda Foster', 'Endocrinologist', 6, 'amanda.foster@hospital.org', '+1 555-0108', 8, 175.00, 4.85, 'Off Duty'),
('DOC-109', 'Dr. James Harrison', 'Pulmonologist', 6, 'james.harrison@hospital.org', '+1 555-0109', 11, 185.00, 4.81, 'On Call'),
('DOC-110', 'Dr. Elena Rostova', 'Cardiovascular Surgeon', 1, 'elena.rostova@hospital.org', '+1 555-0110', 17, 240.00, 4.94, 'In Surgery');

-- 3. SEED NURSES
INSERT INTO nurses (nurse_id, name, department_id, shift, contact, status) VALUES
('NUR-201', 'Nurse Clara Oswald', 1, 'Morning', '+1 555-0201', 'On Duty'),
('NUR-202', 'Nurse Donna Noble', 2, 'Evening', '+1 555-0202', 'On Duty'),
('NUR-203', 'Nurse Martha Jones', 7, 'Night', '+1 555-0203', 'On Duty'),
('NUR-204', 'Nurse Rose Tyler', 3, 'Morning', '+1 555-0204', 'On Duty'),
('NUR-205', 'Nurse Amy Pond', 5, 'Evening', '+1 555-0205', 'Off Duty'),
('NUR-206', 'Nurse Rory Williams', 4, 'Morning', '+1 555-0206', 'On Duty'),
('NUR-207', 'Nurse Bill Potts', 6, 'Night', '+1 555-0207', 'On Duty'),
('NUR-208', 'Nurse Grace Holloway', 7, 'Morning', '+1 555-0208', 'On Duty');

-- 4. SEED ROOMS & BEDS
INSERT INTO rooms (room_number, ward_type, floor, bed_count, occupied_beds, daily_rate, status) VALUES
('ICU-101', 'ICU', 1, 2, 2, 1200.00, 'Occupied'),
('ICU-102', 'ICU', 1, 2, 1, 1200.00, 'Available'),
('CCU-201', 'CCU', 2, 2, 0, 1100.00, 'Available'),
('GEN-301', 'General Ward', 3, 4, 3, 400.00, 'Available'),
('GEN-302', 'General Ward', 3, 4, 4, 400.00, 'Occupied'),
('GEN-303', 'General Ward', 3, 4, 1, 400.00, 'Available'),
('PVT-401', 'Private Suite', 4, 1, 1, 850.00, 'Occupied'),
('PVT-402', 'Private Suite', 4, 1, 0, 850.00, 'Available'),
('PVT-403', 'Private Suite', 4, 1, 0, 850.00, 'Maintenance'),
('SEMI-501', 'Semi-Private', 5, 2, 1, 600.00, 'Available'),
('SEMI-502', 'Semi-Private', 5, 2, 2, 600.00, 'Occupied');
