USE student_management;

-- Insert 15 Students
INSERT INTO Students (first_name, last_name, email, phone_number, date_of_birth) VALUES
('John', 'Doe', 'john.doe@example.com', '555-1010', '2001-04-15'),
('Jane', 'Smith', 'jane.smith@example.com', '555-1011', '2000-08-22'),
('Michael', 'Johnson', 'michael.j@example.com', '555-1012', '1999-11-05'),
('Emily', 'Davis', 'emily.davis@example.com', '555-1013', '2002-02-14'),
('William', 'Brown', 'william.b@example.com', '555-1014', '2001-09-30'),
('Olivia', 'Jones', 'olivia.jones@example.com', '555-1015', '2000-12-01'),
('James', 'Garcia', 'james.g@example.com', '555-1016', '1999-07-18'),
('Sophia', 'Martinez', 'sophia.m@example.com', '555-1017', '2001-10-10'),
('Benjamin', 'Rodriguez', 'ben.rodriguez@example.com', '555-1018', '2002-05-20'),
('Isabella', 'Hernandez', 'isabella.h@example.com', '555-1019', '2001-03-08'),
('Lucas', 'Lopez', 'lucas.lopez@example.com', '555-1020', '2000-01-25'),
('Mia', 'Gonzalez', 'mia.gonzalez@example.com', '555-1021', '1999-06-11'),
('Alexander', 'Wilson', 'alex.wilson@example.com', '555-1022', '2001-11-14'),
('Charlotte', 'Anderson', 'charlotte.a@example.com', '555-1023', '2002-08-04'),
('Ethan', 'Thomas', 'ethan.thomas@example.com', '555-1024', '2000-09-17');

-- Insert 5 Courses
INSERT INTO Courses (course_name, instructor, credits) VALUES
('Introduction to Java', 'Dr. Alan Turing', 3),
('Advanced Spring Boot', 'Prof. Ada Lovelace', 4),
('Database Management Systems', 'Dr. Edgar Codd', 3),
('Frontend Web Development', 'Prof. Tim Berners-Lee', 3),
('Data Structures and Algorithms', 'Dr. Donald Knuth', 4);

-- Insert 15 Enrollments
INSERT INTO Enrollments (student_id, course_id, enrollment_date) VALUES
(1, 1, '2023-09-01'),
(1, 3, '2023-09-01'),
(2, 1, '2023-09-02'),
(3, 2, '2023-09-03'),
(4, 4, '2023-09-04'),
(5, 5, '2023-09-05'),
(6, 4, '2023-09-06'),
(7, 3, '2023-09-07'),
(8, 2, '2023-09-08'),
(9, 1, '2023-09-09'),
(10, 5, '2023-09-10'),
(11, 4, '2023-09-11'),
(12, 3, '2023-09-12'),
(13, 2, '2023-09-13'),
(14, 1, '2023-09-14');
