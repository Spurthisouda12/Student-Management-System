document.addEventListener('DOMContentLoaded', async () => {
    // Fetch courses once for the enroll modal
    try {
        window.currentCourses = await ApiService.getCourses();
    } catch (e) {
        console.error("Failed to fetch courses for enrollment:", e);
    }

    loadStudents();

    // Setup Search Event Listener (Debounced)
    let searchTimeout;
    document.getElementById('searchInput').addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const keyword = e.target.value.trim();
            if (keyword) {
                searchStudents(keyword);
            } else {
                loadStudents();
            }
        }, 300);
    });

    // Setup Form Submit Listener
    document.getElementById('studentForm').addEventListener('submit', handleFormSubmit);

    // Setup Enroll Form Submit Listener
    document.getElementById('enrollForm').addEventListener('submit', handleEnrollSubmit);
});

// Load all students
async function loadStudents() {
    try {
        const students = await ApiService.getStudents();
        renderTable(students);
    } catch (error) {
        showTableError('Failed to load students. Ensure backend is running.');
    }
}

// Search students
async function searchStudents(keyword) {
    try {
        const students = await ApiService.searchStudents(keyword);
        renderTable(students);
    } catch (error) {
        showTableError('Search failed.');
    }
}

// Render Table
function renderTable(students) {
    const tbody = document.getElementById('studentTableBody');
    tbody.innerHTML = '';

    if (students.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">No students found.</td></tr>`;
        return;
    }

    students.forEach(s => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${s.studentId}</td>
            <td style="font-weight: 500;">${s.firstName} ${s.lastName}</td>
            <td>${s.email}</td>
            <td>${s.phoneNumber || '-'}</td>
            <td>${s.dateOfBirth || '-'}</td>
            <td class="action-btns">
                <button class="btn btn-sm" style="background-color: var(--secondary); color: white;" onclick="openEnrollModal(${s.studentId}, '${s.firstName.replace(/'/g, "\\'")} ${s.lastName.replace(/'/g, "\\'")}')">Enroll</button>
                <button class="btn btn-sm btn-edit" onclick="editStudent(${s.studentId})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteStudent(${s.studentId})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function showTableError(message) {
    document.getElementById('studentTableBody').innerHTML = `
        <tr><td colspan="6" style="text-align: center; color: var(--danger);">${message}</td></tr>
    `;
}

// ================= Modal & Form Logic =================

const modal = document.getElementById('studentModal');
const form = document.getElementById('studentForm');
const formError = document.getElementById('formError');
let isEditing = false;

function openModal() {
    isEditing = false;
    document.getElementById('modalTitle').textContent = 'Add New Student';
    form.reset();
    document.getElementById('studentId').value = '';
    formError.style.display = 'none';
    modal.classList.add('active');
}

function closeModal() {
    modal.classList.remove('active');
}

async function editStudent(id) {
    try {
        const student = await ApiService.getStudentById(id);
        isEditing = true;
        document.getElementById('modalTitle').textContent = 'Edit Student';
        
        document.getElementById('studentId').value = student.studentId;
        document.getElementById('firstName').value = student.firstName;
        document.getElementById('lastName').value = student.lastName;
        document.getElementById('email').value = student.email;
        document.getElementById('phone').value = student.phoneNumber || '';
        document.getElementById('dob').value = student.dateOfBirth || '';

        formError.style.display = 'none';
        modal.classList.add('active');
    } catch (error) {
        alert('Could not fetch student details.');
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();
    const saveBtn = document.getElementById('saveBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    const id = document.getElementById('studentId').value;
    const data = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phoneNumber: document.getElementById('phone').value || null,
        dateOfBirth: document.getElementById('dob').value || null
    };

    try {
        if (isEditing) {
            await ApiService.updateStudent(id, data);
        } else {
            await ApiService.createStudent(data);
        }
        
        closeModal();
        
        // Refresh table, keeping search context if any
        const searchVal = document.getElementById('searchInput').value.trim();
        if (searchVal) searchStudents(searchVal);
        else loadStudents();

    } catch (error) {
        formError.textContent = error.message || 'Validation failed. Check your inputs.';
        formError.style.display = 'block';
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Student';
    }
}

async function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
        try {
            await ApiService.deleteStudent(id);
            // Refresh table
            const searchVal = document.getElementById('searchInput').value.trim();
            if (searchVal) searchStudents(searchVal);
            else loadStudents();
        } catch (error) {
            alert('Failed to delete student.');
        }
    }
}

// ================= Enroll Modal Logic =================

function openEnrollModal(studentId, studentName) {
    document.getElementById('enrollStudentId').value = studentId;
    document.getElementById('enrollModalTitle').textContent = `Enroll ${studentName} in Courses`;
    
    const courseSelect = document.getElementById('enrollCourseSelect');
    courseSelect.innerHTML = '';
    
    if (window.currentCourses && window.currentCourses.length > 0) {
        window.currentCourses.forEach(course => {
            const option = document.createElement('option');
            option.value = course.courseId;
            option.textContent = `${course.courseName} (${course.credits} Credits) - ${course.instructor}`;
            courseSelect.appendChild(option);
        });
    } else {
        const option = document.createElement('option');
        option.textContent = 'No courses available';
        option.disabled = true;
        courseSelect.appendChild(option);
    }
    
    document.getElementById('enrollModal').classList.add('active');
}

function closeEnrollModal() {
    document.getElementById('enrollModal').classList.remove('active');
}

async function handleEnrollSubmit(e) {
    e.preventDefault();
    
    const studentId = document.getElementById('enrollStudentId').value;
    const courseSelect = document.getElementById('enrollCourseSelect');
    
    const selectedOptions = Array.from(courseSelect.selectedOptions);
    if (selectedOptions.length === 0) {
        alert('Please select at least one course.');
        return;
    }

    try {
        const submitBtn = document.querySelector('#enrollForm button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enrolling...';

        // Enroll in all selected courses concurrently
        const promises = selectedOptions.map(option => {
            return ApiService.enrollStudent(studentId, option.value);
        });
        
        await Promise.all(promises);
        
        alert(`Successfully enrolled in ${selectedOptions.length} course(s)!`);
        closeEnrollModal();
    } catch (error) {
        alert('Error enrolling in courses: ' + error.message);
    } finally {
        const submitBtn = document.querySelector('#enrollForm button[type="submit"]');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Confirm Enroll';
    }
}
