USE student_management;

-- 1. Fetch all enrolled students per course using JOINs
SELECT 
    c.course_name,
    c.instructor,
    s.first_name,
    s.last_name,
    s.email,
    e.enrollment_date
FROM 
    Courses c
JOIN 
    Enrollments e ON c.course_id = e.course_id
JOIN 
    Students s ON e.student_id = s.student_id
ORDER BY 
    c.course_name, s.last_name;

-- 2. Count the number of students enrolled in each course
SELECT 
    c.course_name,
    COUNT(e.student_id) AS total_students
FROM 
    Courses c
LEFT JOIN 
    Enrollments e ON c.course_id = e.course_id
GROUP BY 
    c.course_name
ORDER BY 
    total_students DESC;

-- 3. Fetch all courses a specific student is enrolled in (e.g., student_id = 1)
SELECT 
    s.first_name,
    s.last_name,
    c.course_name,
    c.credits
FROM 
    Students s
JOIN 
    Enrollments e ON s.student_id = e.student_id
JOIN 
    Courses c ON e.course_id = c.course_id
WHERE 
    s.student_id = 1;
