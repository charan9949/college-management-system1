# College Management System

A full-stack production-ready College Management System built with **Spring Boot 3** (Java 17), **React 18** (Vite), and **MySQL**.

## 🧱 Tech Stack

| Layer          | Technology                              |
|---------------|----------------------------------------|
| Backend       | Spring Boot 3.2, Java 17              |
| Frontend      | React 18, Vite, Material UI 5         |
| Database      | MySQL 8                               |
| Auth          | JWT (jjwt), Spring Security 6, BCrypt |
| ORM           | Hibernate / Spring Data JPA           |
| Charts        | Recharts                              |
| HTTP Client   | Axios                                 |

## 📦 Features

- **Role-Based Access Control** — Admin, Faculty, Student
- **JWT Authentication** with token-based security
- **Student Management** — CRUD, search, pagination
- **Faculty Management** — CRUD, department filtering
- **Course Management** — Create courses, assign faculty, enroll students
- **Attendance Module** — Bulk marking, percentage tracking, date filtering
- **Examination Module** — Create exams, enter marks, auto-grade calculation
- **Fee Management** — Payment tracking, receipt generation, revenue reports
- **Timetable Module** — Day-wise schedule with room/faculty assignment
- **Notifications** — Admin announcements with priority levels
- **Dashboard** — Role-specific stats with interactive charts
- **Responsive UI** — Dark theme with glassmorphism design

## 🚀 Setup Instructions

### Prerequisites

- Java 17+ (JDK)
- Node.js 18+
- MySQL 8+
- Maven 3.8+

### 1. Database Setup

```bash
mysql -u root -p < schema.sql
```

Or create the database manually:
```sql
CREATE DATABASE college_management;
```

### 2. Backend Setup

```bash
cd backend

# Update database credentials in:
# src/main/resources/application.properties
# spring.datasource.username=root
# spring.datasource.password=root

# Build and run
mvn clean install
mvn spring-boot:run
```

Backend runs on **http://localhost:8080**

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:5173**

### 4. Default Admin Login

- Email: `admin@college.com`
- Password: `admin123`

## 📁 Project Structure

```
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/college/
│       ├── CollegeApplication.java
│       ├── config/          # Security, CORS config
│       ├── controller/      # REST API controllers
│       ├── dto/             # Request/Response DTOs
│       ├── entity/          # JPA Entity classes
│       ├── exception/       # Global exception handling
│       ├── repository/      # Spring Data JPA repos
│       ├── security/        # JWT filter, token provider
│       └── service/         # Business logic services
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/             # Axios API services
│       ├── contexts/        # Auth context (React)
│       ├── layouts/         # Dashboard layout
│       ├── pages/           # All page components
│       ├── App.jsx          # Router + Theme
│       └── index.css        # Global styles
├── schema.sql               # MySQL database schema
└── README.md
```

## 🔗 API Endpoints

| Method | Endpoint                          | Access         |
|--------|----------------------------------|----------------|
| POST   | /api/auth/login                  | Public         |
| POST   | /api/auth/register               | Public         |
| GET    | /api/dashboard                   | Authenticated  |
| GET    | /api/students                    | Auth           |
| POST   | /api/students                    | Admin          |
| PUT    | /api/students/{id}               | Admin          |
| DELETE | /api/students/{id}               | Admin          |
| GET    | /api/faculty                     | Auth           |
| POST   | /api/faculty                     | Admin          |
| GET    | /api/courses                     | Auth           |
| POST   | /api/courses                     | Admin          |
| POST   | /api/courses/{id}/enroll/{sid}   | Admin/Faculty  |
| POST   | /api/attendance/mark             | Admin/Faculty  |
| GET    | /api/attendance/student/{id}     | Auth           |
| POST   | /api/exams                       | Admin/Faculty  |
| POST   | /api/exams/results               | Admin/Faculty  |
| GET    | /api/fees                        | Admin          |
| POST   | /api/fees/{id}/pay               | Auth           |
| GET    | /api/timetable                   | Auth           |
| POST   | /api/notifications               | Admin          |
