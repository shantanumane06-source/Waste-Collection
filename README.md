# EcoCollect – Full Stack Waste Management Platform

A complete Spring Boot + React application with JWT authentication, Google OAuth2, and role-based access control.

---

## Project Structure

```
ecocollect-final/
├── backend/   → Spring Boot 3.2.4 (Java 21)
└── frontend/  → React 18 + Tailwind CSS
```

---

## Backend Setup

### Prerequisites
- Java 21+
- Maven 3.8+
- MySQL 8+

### 1. Configure database & credentials

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/wasteCollection?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

app.jwt.secret=ecocollect_super_secret_jwt_key_32chars_minimum_length_here_256bits

# Google OAuth2 – get from console.cloud.google.com
spring.security.oauth2.client.registration.google.client-id=YOUR_GOOGLE_CLIENT_ID
spring.security.oauth2.client.registration.google.client-secret=YOUR_GOOGLE_CLIENT_SECRET
```

### 2. Google OAuth2 setup

1. Go to https://console.cloud.google.com
2. Create a new project → APIs & Services → Credentials
3. Create OAuth2 Client ID (Web application)
4. Add Authorized redirect URI: `http://localhost:8080/login/oauth2/code/google`
5. Copy Client ID and Secret into `application.properties`

### 3. Run the backend

```bash
cd backend
mvn spring-boot:run
```

Backend starts on **http://localhost:8080**

### Seed an Admin user (one-time)

After first run, manually update a user's role in MySQL:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@yourdomain.com';
```

---

## Frontend Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Run the frontend

```bash
npm start
```

Frontend starts on **http://localhost:3000**

---

## API Reference

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login → JWT |
| POST | `/api/auth/collector/register` | Public | Collector register |
| GET | `/api/bookings/my` | USER | My bookings |
| POST | `/api/bookings` | USER | Create booking |
| PUT | `/api/bookings/{id}/cancel` | USER | Cancel booking |
| GET | `/api/bookings/pending` | COLLECTOR | Pending requests |
| GET | `/api/bookings/collector` | COLLECTOR | My assigned bookings |
| PUT | `/api/bookings/{id}/status` | COLLECTOR/ADMIN | Update status |
| GET | `/api/bookings` | ADMIN | All bookings |
| PUT | `/api/bookings/{bId}/assign/{cId}` | ADMIN | Assign collector |
| POST | `/api/complaints` | USER | Submit complaint |
| GET | `/api/complaints/my` | USER | My complaints |
| GET | `/api/complaints` | ADMIN | All complaints |
| PUT | `/api/complaints/{id}/resolve` | ADMIN | Resolve complaint |
| POST | `/api/feedback` | USER | Submit feedback |
| GET | `/api/feedback` | ADMIN | All feedback |
| GET | `/api/users` | ADMIN | All users |
| GET | `/api/users/me` | Any | Current user |
| GET | `/api/collector` | ADMIN | All collectors |
| GET | `/api/collector/me` | COLLECTOR | My profile |

---

## Auth Flow

```
User → POST /api/auth/login → { token, role, name, email }
     → Store token in localStorage
     → Send as: Authorization: Bearer <token>

Google → GET /oauth2/authorization/google
       → Redirects to frontend /oauth2/callback?token=xxx&role=user
       → AuthContext reads token from URL params
```

---

## Roles

| Role | Access |
|------|--------|
| `USER` | Book waste, view own bookings, submit complaints/feedback |
| `COLLECTOR` | View pending pickups, mark complete, view profile |
| `ADMIN` | Full access — all bookings, users, collectors, complaints, feedback |
