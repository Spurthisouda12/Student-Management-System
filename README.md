# Student Management System - Full Stack Application

A fully functional, modern web application for managing students and courses, built as a 1-week full-stack assignment.

## 🚀 Technology Stack

- **Frontend:** HTML5, CSS3 (Modern Flexbox/Grid layouts), Vanilla JavaScript (ES6+), Fetch API.
- **Backend:** Java 17, Spring Boot 3.2.4, Spring Data JPA, Hibernate, Bean Validation.
- **Database:** MySQL 8+
- **Architecture:** RESTful APIs, Single Page Application (SPA) feel with dynamic DOM updates.

## 📂 Project Structure

```text
/task
│
├── /database             # Contains SQL scripts (Schema, dummy data, and JOIN queries)
├── /backend              # Spring Boot Java Application (Maven)
├── /frontend             # HTML/CSS/JS UI files
└── README.md             # Project documentation
```

## 🛠️ Setup Instructions

### 1. Database Setup
1. Ensure you have a MySQL server running locally.
2. Open MySQL Workbench (or your preferred client).
3. Execute the SQL scripts located in the `/database` folder in this order:
   - `schema.sql`: Creates the database and tables.
   - `data.sql`: Inserts dummy students and courses.
   - `queries.sql`: (Optional) Verifies the JOIN functionality.

### 2. Backend Setup
1. Open Eclipse (or IntelliJ/VS Code).
2. Import the `backend` folder as an **Existing Maven Project**.
3. Open `backend/src/main/resources/application.properties` and update `spring.datasource.password` to match your MySQL password.
4. Run the `BackendApplication.java` file as a Java Application. The server will start on `http://localhost:8081`.

### 3. Frontend Setup
1. The frontend requires no build tools or npm! 
2. Ensure the backend is running.
3. Simply open `frontend/index.html` in any modern web browser.
4. Use any username and password to "Login" and explore the application.

## 📡 API Endpoints

The Spring Boot backend exposes the following REST APIs:

### Students API
- `GET /api/students`: Fetch all students.
- `GET /api/students/{id}`: Fetch a specific student by ID.
- `GET /api/students/search?keyword=...`: Search students by name or email dynamically.
- `POST /api/students`: Add a new student.
- `PUT /api/students/{id}`: Update an existing student.
- `DELETE /api/students/{id}`: Delete a student.

### Courses API
- `GET /api/courses`: Fetch all courses.
- `GET /api/courses/{id}`: Fetch a specific course by ID.

### Enrollments API
- `GET /api/enrollments`: Fetch all enrollments.
- `POST /api/enrollments?studentId=X&courseId=Y`: Enroll a student into a course.

## ✨ Features

- **Modern Glassmorphism UI:** Clean gradients, smooth hover animations, and a responsive grid system.
- **No Page Reloads:** All CRUD actions (Create, Read, Update, Delete) are handled dynamically using JavaScript Promises.
- **Global Error Handling:** The Spring Boot backend gracefully intercepts errors and validation failures, returning structured JSON responses. 

---
*Built to fulfill the 1-Week Full Stack Assignment requirements.*
