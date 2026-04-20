// Base URL for the Spring Boot Backend API
const API_BASE_URL = 'http://localhost:8080/api';

/**
 * Utility class to handle API requests seamlessly
 */
class ApiService {

    // Helper method to make requests
    static async request(endpoint, method = 'GET', data = null) {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (data && (method === 'POST' || method === 'PUT')) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `HTTP Error: ${response.status}`);
            }

            // DELETE usually returns 204 No Content
            if (response.status === 204) return null;

            return await response.json();
        } catch (error) {
            console.error(`API Request Failed: [${method}] ${endpoint}`, error);
            throw error;
        }
    }

    // Students API
    static getStudents() { return this.request('/students'); }
    static searchStudents(keyword) { return this.request(`/students/search?keyword=${encodeURIComponent(keyword)}`); }
    static getStudentById(id) { return this.request(`/students/${id}`); }
    static createStudent(data) { return this.request('/students', 'POST', data); }
    static updateStudent(id, data) { return this.request(`/students/${id}`, 'PUT', data); }
    static deleteStudent(id) { return this.request(`/students/${id}`, 'DELETE'); }

    // Courses API
    static getCourses() { return this.request('/courses'); }
    static getCourseById(id) { return this.request(`/courses/${id}`); }
    static createCourse(data) { return this.request('/courses', 'POST', data); }
    static updateCourse(id, data) { return this.request(`/courses/${id}`, 'PUT', data); }
    static deleteCourse(id) { return this.request(`/courses/${id}`, 'DELETE'); }

    // Enrollments API
    static getEnrollments() { return this.request('/enrollments'); }
    static getEnrollmentsByCourse(courseId) { return this.request(`/enrollments/course/${courseId}`); }
    static enrollStudent(studentId, courseId) {
        return this.request(`/enrollments?studentId=${studentId}&courseId=${courseId}`, 'POST');
    }
}

// Simple Auth Check logic to run on restricted pages
function checkAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn && !window.location.pathname.endsWith('index.html') && window.location.pathname !== '/') {
        window.location.href = 'index.html';
    }
}

function logout() {
    localStorage.removeItem('isLoggedIn');
    window.location.href = 'index.html';
}

// Run auth check if not on login page
checkAuth();
