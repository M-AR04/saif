-- Smart Attendance and Employee Monitoring System (SAEMS)
-- Database Schema for Student Graduation Project
-- Note: Do not run this on a production database without proper security measures.

CREATE DATABASE IF NOT EXISTS saems_db;
USE saems_db;

-- 1. Roles Table
CREATE TABLE IF NOT EXISTS roles (
    role_id INT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE
);

-- Insert Default Roles
INSERT IGNORE INTO roles (role_name) VALUES ('Employee'), ('Manager'), ('HR');

-- 2. Departments Table
CREATE TABLE IF NOT EXISTS departments (
    department_id INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE
);

-- Insert Default Departments
INSERT IGNORE INTO departments (department_name) VALUES ('Information Technology'), ('Human Resources'), ('Sales');

-- 3. Shifts Table
CREATE TABLE IF NOT EXISTS shifts (
    shift_id INT AUTO_INCREMENT PRIMARY KEY,
    shift_name VARCHAR(50) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL
);

-- Insert Default Shifts
INSERT IGNORE INTO shifts (shift_name, start_time, end_time) VALUES 
('Morning Shift', '08:00:00', '16:00:00'),
('Night Shift', '16:00:00', '00:00:00');

-- 4. Users/Employees Table (Combined for simplicity)
CREATE TABLE IF NOT EXISTS employees (
    employee_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL, -- Hashed with bcrypt
    role_id INT NOT NULL,
    department_id INT,
    shift_id INT,
    face_descriptor TEXT, -- Stores the JSON stringified Float32Array from face-api.js
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(role_id),
    FOREIGN KEY (department_id) REFERENCES departments(department_id),
    FOREIGN KEY (shift_id) REFERENCES shifts(shift_id)
);

-- Insert Mock HR Admin (Password is 'password123', hashed using bcrypt)
-- Note: You can generate bcrypt hashes using online tools or a simple Node script.
-- Here we use a pre-calculated hash for 'password123': $2b$10$x.X/o49JtH3rQ7XbV8T1euH/1aW9y3B2JbK49uL7E.E.7l4x5v7.2
INSERT IGNORE INTO employees (first_name, last_name, email, password_hash, role_id, department_id, shift_id) 
VALUES ('Admin', 'User', 'admin@saems.com', '$2b$10$x.X/o49JtH3rQ7XbV8T1euH/1aW9y3B2JbK49uL7E.E.7l4x5v7.2', 3, 2, 1);

-- 5. Geofence Settings Table
CREATE TABLE IF NOT EXISTS geofence_settings (
    setting_id INT AUTO_INCREMENT PRIMARY KEY,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    radius_meters INT NOT NULL DEFAULT 100,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert Default Geofence (e.g., Applied Science Private University coordinates)
INSERT IGNORE INTO geofence_settings (latitude, longitude, radius_meters) 
VALUES (32.028537, 35.875225, 200);

-- 6. Attendance Records Table
CREATE TABLE IF NOT EXISTS attendance_records (
    record_id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    date DATE NOT NULL,
    check_in_time DATETIME NOT NULL,
    check_out_time DATETIME,
    status VARCHAR(20) DEFAULT 'Present', -- Present, Late, Absent
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
);

-- 7. Leave Requests Table
CREATE TABLE IF NOT EXISTS leave_requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    leave_type VARCHAR(50) NOT NULL, -- Sick, Annual, Unpaid
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'Pending', -- Pending, Approved, Rejected
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
);

-- 8. Audit Logs Table (For security monitoring)
CREATE TABLE IF NOT EXISTS audit_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT,
    action VARCHAR(255) NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
);
