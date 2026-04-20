document.addEventListener('DOMContentLoaded', () => {
    // Set username display
    const username = localStorage.getItem('username');
    if (username) {
        document.getElementById('userNameDisplay').textContent = username;
    }

    loadDashboardData();

    // Setup form listener
    document.getElementById('courseForm').addEventListener('submit', handleCourseSubmit);
    document.getElementById('enrollForm').addEventListener('submit', handleEnrollSubmit);
});

async function loadDashboardData() {
    try {
        // Fetch data concurrently for performance
        const [students, courses, enrollments] = await Promise.all([
            ApiService.getStudents(),
            ApiService.getCourses(),
            ApiService.getEnrollments()
        ]);

        // Update Stat Cards
        window.currentStudents = students;
        document.getElementById('totalStudents').textContent = students.length;
        document.getElementById('totalCourses').textContent = courses.length;
        document.getElementById('totalEnrollments').textContent = enrollments.length;

        // Render Courses Table
        renderCoursesTable(courses);

    } catch (error) {
        console.error('Failed to load dashboard data:', error);
        document.getElementById('courseTableBody').innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; color: var(--danger);">
                    Error loading data. Please ensure the backend server is running on localhost:8080.
                </td>
            </tr>
        `;
    }
}

function renderCoursesTable(courses) {
    const tbody = document.getElementById('courseTableBody');
    tbody.innerHTML = '';

    if (courses.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center;">No courses found.</td></tr>`;
        return;
    }

    // Keep courses in memory for easy editing
    window.currentCourses = courses;

    courses.forEach(course => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${course.courseId}</td>
            <td style="font-weight: 500;">${course.courseName}</td>
            <td>${course.instructor}</td>
            <td><span style="background-color: #E0E7FF; color: #4338CA; padding: 2px 8px; border-radius: 12px; font-size: 0.75rem; font-weight: 600;">${course.credits} Credits</span></td>
            <td>
                <button class="btn" style="background-color: #0D9488; color: white; padding: 0.25rem 0.5rem; font-size: 0.75rem; margin-right: 0.5rem;" onclick="openViewEnrollsModal(${course.courseId}, '${course.courseName.replace(/'/g, "\\'")}')">View</button>
                <button class="btn" style="background-color: var(--secondary); color: white; padding: 0.25rem 0.5rem; font-size: 0.75rem; margin-right: 0.5rem;" onclick="openEnrollModal(${course.courseId})">Enroll</button>
                <button class="btn btn-primary" style="padding: 0.25rem 0.5rem; font-size: 0.75rem; margin-right: 0.5rem;" onclick="editCourse(${course.courseId})">Edit</button>
                <button class="btn btn-danger" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="deleteCourse(${course.courseId})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// --- Course Modal Logic ---

function openCourseModal() {
    document.getElementById('courseModal').classList.add('active');
    document.getElementById('courseModalTitle').textContent = 'Add New Course';
    document.getElementById('courseForm').reset();
    document.getElementById('courseId').value = '';
}

function closeCourseModal() {
    document.getElementById('courseModal').classList.remove('active');
}

function editCourse(id) {
    const course = window.currentCourses.find(c => c.courseId === id);
    if (!course) return;

    document.getElementById('courseModal').classList.add('active');
    document.getElementById('courseModalTitle').textContent = 'Edit Course';
    
    document.getElementById('courseId').value = course.courseId;
    document.getElementById('courseName').value = course.courseName;
    document.getElementById('instructor').value = course.instructor;
    document.getElementById('credits').value = course.credits;
}

async function deleteCourse(id) {
    if (!confirm('Are you sure you want to delete this course?')) return;
    try {
        await ApiService.deleteCourse(id);
        loadDashboardData(); // Refresh data
    } catch (error) {
        alert('Error deleting course: ' + error.message);
    }
}

async function handleCourseSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('courseId').value;
    const courseData = {
        courseName: document.getElementById('courseName').value,
        instructor: document.getElementById('instructor').value,
        credits: parseInt(document.getElementById('credits').value, 10)
    };

    try {
        if (id) {
            await ApiService.updateCourse(id, courseData);
        } else {
            await ApiService.createCourse(courseData);
        }
        closeCourseModal();
        loadDashboardData(); // Refresh data
    } catch (error) {
        alert('Error saving course: ' + error.message);
    }
}

// --- Enroll Modal Logic ---

function openEnrollModal(courseId) {
    const course = window.currentCourses.find(c => c.courseId === courseId);
    if (!course) return;

    document.getElementById('enrollCourseId').value = courseId;
    document.getElementById('enrollModalTitle').textContent = `Enroll Students in ${course.courseName}`;
    
    const studentSelect = document.getElementById('enrollStudentSelect');
    studentSelect.innerHTML = '';
    
    if (window.currentStudents && window.currentStudents.length > 0) {
        window.currentStudents.forEach(student => {
            const option = document.createElement('option');
            option.value = student.studentId;
            option.textContent = `${student.firstName} ${student.lastName} (${student.email})`;
            studentSelect.appendChild(option);
        });
    } else {
        const option = document.createElement('option');
        option.textContent = 'No students available';
        option.disabled = true;
        studentSelect.appendChild(option);
    }
    
    document.getElementById('enrollModal').classList.add('active');
}

function closeEnrollModal() {
    document.getElementById('enrollModal').classList.remove('active');
}

async function handleEnrollSubmit(e) {
    e.preventDefault();
    
    const courseId = document.getElementById('enrollCourseId').value;
    const studentSelect = document.getElementById('enrollStudentSelect');
    
    const selectedOptions = Array.from(studentSelect.selectedOptions);
    if (selectedOptions.length === 0) {
        alert('Please select at least one student.');
        return;
    }

    try {
        const submitBtn = document.querySelector('#enrollForm button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enrolling...';

        // Enroll all selected students concurrently
        const promises = selectedOptions.map(option => {
            return ApiService.enrollStudent(option.value, courseId);
        });
        
        await Promise.all(promises);
        
        alert(`Successfully enrolled ${selectedOptions.length} student(s)!`);
        closeEnrollModal();
        loadDashboardData(); // Refresh data to update enrollments count
    } catch (error) {
        alert('Error enrolling students: ' + error.message);
    } finally {
        const submitBtn = document.querySelector('#enrollForm button[type="submit"]');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Confirm Enroll';
    }
}

// --- View Enrolls Modal Logic ---

async function openViewEnrollsModal(courseId, courseName) {
    document.getElementById('viewEnrollsModal').classList.add('active');
    document.getElementById('viewEnrollsModalTitle').textContent = `Enrollments for ${courseName}`;
    
    const tbody = document.getElementById('viewEnrollsTableBody');
    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Loading...</td></tr>';
    
    try {
        const enrollments = await ApiService.getEnrollmentsByCourse(courseId);
        tbody.innerHTML = '';
        
        if (!enrollments || enrollments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No students enrolled yet.</td></tr>';
            return;
        }
        
        enrollments.forEach(enroll => {
            const tr = document.createElement('tr');
            const student = enroll.student || {}; 
            const studentId = student.studentId || 'N/A';
            const studentName = (student.firstName && student.lastName) ? `${student.firstName} ${student.lastName}` : 'Unknown';
            const enrollDate = enroll.enrollmentDate || 'N/A';
            
            tr.innerHTML = `
                <td>#${enroll.enrollmentId}</td>
                <td>#${studentId}</td>
                <td style="font-weight: 500;">${studentName}</td>
                <td>${enrollDate}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--danger);">Error loading enrollments.</td></tr>`;
        console.error("Failed to load enrollments", error);
    }
}

function closeViewEnrollsModal() {
    document.getElementById('viewEnrollsModal').classList.remove('active');
}



