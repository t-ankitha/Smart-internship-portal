# Internship Portal - Backend

Spring Boot + Maven backend for the Internship Portal frontend.

## Tech Stack
- Java 17
- Spring Boot 3.2.5
- Spring Web
- Spring Data JPA
- MySQL
- Lombok
- Thymeleaf
- Spring DevTools

## Prerequisites
- Java 17+
- Maven 3.6+
- MySQL 8.x running on localhost:3306

## Setup

### 1. Configure Database
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/internship_portal?createDatabaseIfNotExist=true&...
spring.datasource.username=root
spring.datasource.password=root   # change to your MySQL password
```

### 2. Run
```bash
mvn spring-boot:run
```
The server starts on **http://localhost:8080**

The database and tables are auto-created on first run (`ddl-auto=update`).

## API Endpoints

### Students  `GET|POST /api/students`
| Method | URL | Description |
|--------|-----|-------------|
| GET    | /api/students | List all (optional `?search=`) |
| GET    | /api/students/{id} | Get by ID |
| POST   | /api/students | Create |
| PUT    | /api/students/{id} | Update |
| DELETE | /api/students/{id} | Delete |
| GET    | /api/students/{id}/matched-internships | Skill-matched internships |

### Internships  `GET|POST /api/internships`
| Method | URL | Description |
|--------|-----|-------------|
| GET    | /api/internships | List all (optional `?status=OPEN`) |
| GET    | /api/internships/{id} | Get by ID |
| POST   | /api/internships | Create |
| PUT    | /api/internships/{id} | Update |
| DELETE | /api/internships/{id} | Delete |
| GET    | /api/internships/search?q= | Search |
| GET    | /api/internships/domains | List domains |
| GET    | /api/internships/{id}/matched-students | Skill-matched students |

### Applications  `GET|POST /api/applications`
| Method | URL | Description |
|--------|-----|-------------|
| POST   | /api/applications | Apply (body: studentId, internshipId, coverLetter) |
| GET    | /api/applications/student/{id} | By student |
| GET    | /api/applications/internship/{id} | By internship |
| PATCH  | /api/applications/{id}/status | Update status |
| DELETE | /api/applications/{id} | Withdraw |
| GET    | /api/applications/stats | Stats summary |

### Dashboard
| Method | URL | Description |
|--------|-----|-------------|
| GET    | /api/dashboard/stats | Aggregated stats |

## Connecting with Frontend
The frontend (Vite React) runs on `http://localhost:5173` by default.
CORS is pre-configured for both `localhost:5173` and `localhost:3000`.

Start backend first, then run:
```bash
cd frontend-portal
npm install
npm run dev
```
