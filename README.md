# School ERP System

A full-stack School ERP (Enterprise Resource Planning) system built with **Spring Boot** (backend) and **React + Vite** (frontend), containerized with Docker Compose.

---

## Tech Stack

### Backend
- Java 17 + Spring Boot 3.2.5
- Spring Security + JWT authentication
- Spring Data JPA + MySQL 8.0
- SpringDoc OpenAPI (Swagger UI)
- Apache POI (Excel export) + iText PDF
- Maven

### Frontend
- React 18 + Vite
- Tailwind CSS
- TanStack React Query
- React Router v6
- Axios
- Recharts (dashboard charts)
- React Hook Form + Yup

### Infrastructure
- Docker + Docker Compose
- Nginx (frontend reverse proxy)

---

## Features

| Module | Description |
|---|---|
| **Authentication** | JWT-based login, role-based access control |
| **Dashboard** | Stats overview with charts |
| **Students** | Add, view, update student profiles |
| **Staff** | Staff management and profiles |
| **Academic** | Academic years, classes, sections, subjects |
| **Admission** | Admission enquiry management |
| **Enrollment** | Student enrollment per academic year |
| **Attendance** | Student and staff attendance tracking |
| **Exams** | Exam scheduling, marks entry, report cards |
| **Fees** | Fee structures, collection, due reports |
| **Timetable** | Class timetable management |
| **Library** | Book inventory, issue and return tracking |
| **Hostel** | Room management and student allotments |
| **Transport** | Routes and vehicle management |
| **HR** | Leave applications, salary records |
| **Notices** | School notice board |
| **Reports** | Exportable reports |

---

## Project Structure

```
school/
├── docker-compose.yml
├── .env.example
├── school-erp-backend/        # Spring Boot API
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/schoolerp/
│           │   ├── config/
│           │   ├── controller/
│           │   ├── dto/
│           │   ├── entity/
│           │   ├── repository/
│           │   ├── security/
│           │   └── exception/
│           └── resources/
│               ├── application.yml
│               ├── application-dev.yml
│               ├── application-prod.yml
│               └── schema.sql
└── school-erp-frontend/       # React App
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    └── src/
        ├── api/
        ├── components/
        ├── context/
        └── pages/
```

---

## Getting Started

### Prerequisites
- [Docker](https://www.docker.com/) and Docker Compose
- (For local dev) Java 17+, Node.js 18+, Maven, MySQL 8.0

### Run with Docker Compose (Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/your-username/school-erp.git
cd school-erp

# 2. Copy the environment file and update values
cp .env.example .env

# 3. Start all services
docker-compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost |
| Backend API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |

---

### Run Locally (Development)

#### Backend

```bash
cd school-erp-backend

# Make sure MySQL is running and schema is created
# Update src/main/resources/application-dev.yml with your DB credentials

mvn spring-boot:run
# API runs at http://localhost:8080
```

#### Frontend

```bash
cd school-erp-frontend

# Copy and configure environment
cp .env.example .env.local

npm install
npm run dev
# App runs at http://localhost:5173
```

---

## Environment Variables

Copy `.env.example` to `.env` and set the values:

```env
# Database
MYSQL_ROOT_PASSWORD=rootpassword
MYSQL_USER=schoolerp
MYSQL_PASSWORD=schoolerp123

# JWT (use a secure base64-encoded 256-bit key in production)
JWT_SECRET=your_jwt_secret_here

# CORS
CORS_ORIGINS=http://localhost,http://localhost:5173
```

---

## API Documentation

Swagger UI is available at `http://localhost:8080/swagger-ui.html` when the backend is running.

---

## Default Credentials

After first startup, the `DataInitializer` seeds a default admin user:

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `admin123` |

> Change the default password immediately after first login.

---

## License

This project is for educational purposes.
