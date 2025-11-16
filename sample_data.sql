-- Sample Data for University Admission System

-- Insert Faculties
INSERT INTO faculties (faculty_name, faculty_code, dean_name, contact_email, contact_phone, building_location) VALUES
('Faculty of Applied Sciences', 'FAS', 'Prof. Dr. Ahmad bin Hassan', 'fas@university.edu.my', '+60-3-555-0101', 'Block A'),
('Faculty of Accountancy, Finance and Business', 'FAFB', 'Prof. Dr. Siti Aminah binti Rahman', 'fafb@university.edu.my', '+60-3-555-0102', 'Block B'),
('Faculty of Built Environment', 'FBE', 'Prof. Dr. Tan Wei Ming', 'fbe@university.edu.my', '+60-3-555-0103', 'Block C'),
('Faculty of Communication and Creative Industries', 'FCCI', 'Prof. Dr. Nurul Huda binti Abdullah', 'fcci@university.edu.my', '+60-3-555-0104', 'Block D'),
('Faculty of Computing and Information Technology', 'FCIT', 'Prof. Dr. Lim Chee Kong', 'fcit@university.edu.my', '+60-3-555-0105', 'Block E'),
('Faculty of Engineering and Technology', 'FET', 'Prof. Dr. Rajesh Kumar', 'fet@university.edu.my', '+60-3-555-0106', 'Block F'),
('Faculty of Social Science and Humanities', 'FSSH', 'Prof. Dr. Fatimah binti Ismail', 'fssh@university.edu.my', '+60-3-555-0107', 'Block G');

-- Insert Admins (password: admin123)
INSERT INTO admins (username, password_hash, first_name, last_name, email, role, faculty_id) VALUES
('admin_fcit', '$2a$10$pZ/TrY.vBbNxuOpW59CGwO2cIHAsHl8ShmV8ZlcZJUTBqMnW7HpZS', 'Lim', 'Chee Kong', 'admin.fcit@university.edu.my', 'admin', 5),
('admin_fet', '$2a$10$pZ/TrY.vBbNxuOpW59CGwO2cIHAsHl8ShmV8ZlcZJUTBqMnW7HpZS', 'Rajesh', 'Kumar', 'admin.fet@university.edu.my', 'admin', 6),
('admin_fafb', '$2a$10$pZ/TrY.vBbNxuOpW59CGwO2cIHAsHl8ShmV8ZlcZJUTBqMnW7HpZS', 'Siti Aminah', 'Rahman', 'admin.fafb@university.edu.my', 'admin', 2);

-- Insert Programs
INSERT INTO programs (program_name, program_code, faculty_id, degree_level, duration_years, description) VALUES
-- Faculty of Applied Sciences (FAS)
('Bachelor of Science in Applied Chemistry', 'BSc-CHEM', 1, 'undergraduate', 4, 'Study of chemical principles and applications'),
('Bachelor of Science in Applied Physics', 'BSc-PHYS', 1, 'undergraduate', 4, 'Study of physics principles and applications'),
-- Faculty of Accountancy, Finance and Business (FAFB)
('Bachelor of Accountancy', 'BAcc', 2, 'undergraduate', 4, 'Professional accounting program'),
('Bachelor of Finance', 'BFin', 2, 'undergraduate', 4, 'Financial management and investment'),
('Bachelor of Business Administration', 'BBA', 2, 'undergraduate', 4, 'Business management program'),
('Master of Business Administration', 'MBA', 2, 'graduate', 2, 'Executive MBA program'),
-- Faculty of Built Environment (FBE)
('Bachelor of Quantity Surveying', 'BQS', 3, 'undergraduate', 4, 'Construction cost management'),
('Bachelor of Architecture', 'BArch', 3, 'undergraduate', 5, 'Architectural design and planning'),
-- Faculty of Communication and Creative Industries (FCCI)
('Bachelor of Communication (Media Studies)', 'BCom-Media', 4, 'undergraduate', 3, 'Media production and communication'),
('Bachelor of Animation', 'BAnim', 4, 'undergraduate', 3, 'Digital animation and creative arts'),
('Bachelor of Creative Multimedia', 'BCM', 4, 'undergraduate', 3, 'Multimedia design and development'),
-- Faculty of Computing and Information Technology (FCIT)
('Bachelor of Computer Science', 'BCS', 5, 'undergraduate', 4, 'Comprehensive computer science program'),
('Bachelor of Information Technology', 'BIT', 5, 'undergraduate', 4, 'IT infrastructure and systems'),
('Bachelor of Software Engineering', 'BSE', 5, 'undergraduate', 4, 'Software development and engineering'),
('Master of Computer Science', 'MCS', 5, 'graduate', 2, 'Advanced computer science studies'),
-- Faculty of Engineering and Technology (FET)
('Bachelor of Electrical Engineering', 'BEE', 6, 'undergraduate', 4, 'Electrical systems and power'),
('Bachelor of Mechanical Engineering', 'BME', 6, 'undergraduate', 4, 'Mechanical systems and design'),
('Bachelor of Civil Engineering', 'BCE', 6, 'undergraduate', 4, 'Civil infrastructure and construction'),
('Master of Engineering', 'MEng', 6, 'graduate', 2, 'Advanced engineering studies'),
-- Faculty of Social Science and Humanities (FSSH)
('Bachelor of English Studies', 'BES', 7, 'undergraduate', 3, 'English language and literature'),
('Bachelor of Hospitality Management', 'BHM', 7, 'undergraduate', 3, 'Hotel and hospitality management'),
('Bachelor of Psychology', 'BPsy', 7, 'undergraduate', 3, 'Human behavior and mental processes');

-- Insert Sample Users (password: student123)
INSERT INTO users (application_number, username, password_hash, first_name, last_name, email, phone_number, date_of_birth, address, city, state, country) VALUES
('APP1700000001', 'student1', '$2a$10$oLLcmccRaflISxyFEMqlpeHrLnY2U3fOVfA9k6hlLnVco2/5iAHZe', 'Ahmad', 'bin Abdullah', 'ahmad.abdullah@email.com', '+60-12-345-6789', '2000-05-15', 'No. 123, Jalan Tun Razak', 'Kuala Lumpur', 'Wilayah Persekutuan', 'Malaysia'),
('APP1700000002', 'student2', '$2a$10$oLLcmccRaflISxyFEMqlpeHrLnY2U3fOVfA9k6hlLnVco2/5iAHZe', 'Nurul Aisyah', 'binti Ismail', 'nurul.aisyah@email.com', '+60-13-456-7890', '2001-08-22', 'No. 45, Jalan Sultan Ismail', 'Johor Bahru', 'Johor', 'Malaysia'),
('APP1700000003', 'student3', '$2a$10$oLLcmccRaflISxyFEMqlpeHrLnY2U3fOVfA9k6hlLnVco2/5iAHZe', 'Tan Wei Xiang', '', 'tan.weixiang@email.com', '+60-14-567-8901', '1999-12-10', 'No. 78, Lorong Selamat', 'Penang', 'Pulau Pinang', 'Malaysia');

-- Insert Sample Applications
INSERT INTO applications (user_id, program_id, application_date, admission_year, application_status) VALUES
(1, 11, '2024-01-15', 2024, 'accepted'),
(2, 5, '2024-02-01', 2024, 'under_review'),
(3, 17, '2024-02-10', 2024, 'pending');

-- Insert Sample Payments
INSERT INTO payments (user_id, application_id, payment_type, amount, payment_status, payment_method, transaction_id, payment_date) VALUES
(1, 1, 'application_fee', 150.00, 'completed', 'credit_card', 'TXN1700000001', '2024-01-15 10:30:00'),
(2, 2, 'application_fee', 150.00, 'completed', 'debit_card', 'TXN1700000002', '2024-02-01 14:20:00'),
(3, 3, 'application_fee', 150.00, 'completed', 'credit_card', 'TXN1700000003', '2024-02-10 09:15:00');

-- Insert Staff (Teaching Staff / Faculty Members)
INSERT INTO staff (faculty_id, first_name, last_name, email, phone_number, position, specialization, office_location) VALUES
(5, 'Dr. Wong', 'Li Hua', 'wong.lihua@university.edu.my', '+60-3-555-3001', 'Professor', 'Artificial Intelligence', 'Block E-301'),
(5, 'Dr. Kumar', 'Selvam', 'kumar.selvam@university.edu.my', '+60-3-555-3002', 'Associate Professor', 'Database Systems', 'Block E-305'),
(6, 'Dr. Hassan', 'bin Omar', 'hassan.omar@university.edu.my', '+60-3-555-3003', 'Professor', 'Mechanical Engineering', 'Block F-201'),
(2, 'Dr. Jennifer', 'Lim', 'jennifer.lim@university.edu.my', '+60-3-555-3004', 'Senior Lecturer', 'Finance', 'Block B-401');

-- Insert Administrative/Service Departments
INSERT INTO departments (department_name, department_code, contact_email, contact_phone, office_location, description) VALUES
('Department of Admissions and Credit Evaluation', 'DACE', 'admissions@university.edu.my', '+60-3-555-4001', 'Administration Building - Level 1', 'Handles student admissions, application processing, and credit evaluation services'),
('Department of Security', 'SEC', 'security@university.edu.my', '+60-3-555-4002', 'Security Office - Main Gate', 'Ensures campus safety, security, and access control for students and staff'),
('Department of Facilities Management', 'DFM', 'facilities@university.edu.my', '+60-3-555-4003', 'Facilities Office - Block H', 'Manages campus facilities, maintenance, and infrastructure services'),
('Department of Finance', 'FIN', 'finance@university.edu.my', '+60-3-555-4004', 'Finance Office - Administration Building - Level 2', 'Handles financial services, student fees, and university financial operations'),
('Department of Library', 'LIB', 'library@university.edu.my', '+60-3-555-4005', 'Main Library Building', 'Provides library resources, research support, and learning materials'),
('Department of Student Affairs', 'DSA', 'studentaffairs@university.edu.my', '+60-3-555-4006', 'Student Center - Level 2', 'Supports student activities, welfare, counseling, and campus life');

-- Note: Passwords are hashed with bcrypt
-- Default passwords:
-- Admin: admin123
-- Student: student123
