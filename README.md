# RE:ME — Digital Memory Vault

> **Tagline:** Lock a moment. Meet your future self.

A full-stack digital time capsule application where users store personal memories,
messages, goals, predictions, and questions for their future selves. Each memory is
locked inside a digital capsule until a user-selected future date.

The unique feature — **"Meet Your Past Self"** — requires users to answer the same
questions they answered at creation time before the original memory is revealed,
then displays a **Past Me vs Present Me** comparison.

---

## Tech Stack

| Layer        | Technology                          |
|-------------|-------------------------------------|
| Frontend     | React, TypeScript, Tailwind CSS, Vite |
| Backend      | Java 17, Spring Boot 3.2, Spring Web |
| ORM          | Spring Data JPA, Hibernate           |
| Security     | Spring Security, JWT (jjwt)         |
| Database     | MySQL 8                             |
| Build        | Maven                               |

---

## Architecture

```
Frontend (React + TypeScript)
    ↓ REST API (JSON)
Spring Boot Controllers
    ↓
Service Layer (Business Logic)
    ↓
Repository Layer (Spring Data JPA)
    ↓
JPA / Hibernate
    ↓
MySQL Database
```

---

## Project Structure

```
project/
├── src/                          # Frontend (React + TypeScript)
│   ├── components/               # UI components & layout
│   ├── context/                  # Auth context
│   ├── lib/                      # Supabase client & API service
│   ├── pages/                    # All screens
│   └── types/                    # TypeScript types
│
└── backend/                      # Spring Boot Backend
    ├── pom.xml                   # Maven dependencies
    ├── schema.sql                # MySQL database schema
    └── src/main/
        ├── java/com/reme/
        │   ├── RemeApplication.java      # Entry point
        │   ├── config/                   # Security & CORS config
        │   ├── controller/               # REST controllers
        │   ├── dto/                      # Request/Response DTOs
        │   ├── entity/                   # JPA entities
        │   ├── repository/               # Spring Data JPA repos
        │   ├── security/                 # JWT utility & filter
        │   └── service/                  # Business logic
        └── resources/
            └── application.properties    # MySQL & JWT config
```

---

## REST API Endpoints

### Authentication
| Method | Endpoint                | Description              |
|--------|------------------------|--------------------------|
| POST   | `/api/auth/register`   | Register a new user      |
| POST   | `/api/auth/login`      | Login and receive JWT    |

### Capsules
| Method | Endpoint                          | Description                     |
|--------|-----------------------------------|---------------------------------|
| GET    | `/api/capsules`                   | List user's capsules            |
| POST   | `/api/capsules`                   | Create a new capsule            |
| GET    | `/api/capsules/{id}`              | Get capsule with details        |
| PUT    | `/api/capsules/{id}`              | Update a capsule                |
| DELETE | `/api/capsules/{id}`              | Delete a capsule                |
| POST   | `/api/capsules/{id}/responses`    | Save present-time responses     |
| PUT    | `/api/capsules/{id}/open`         | Mark capsule as opened          |

### Reflections
| Method | Endpoint                          | Description                     |
|--------|-----------------------------------|---------------------------------|
| GET    | `/api/reflections`                | List user's reflections         |
| POST   | `/api/reflections/{capsuleId}`    | Create or update a reflection   |

---

## Setup Instructions

### 1. Database (MySQL)

```sql
CREATE DATABASE reme_db;
```

Then run the schema:
```bash
mysql -u root -p < backend/schema.sql
```

### 2. Backend (Spring Boot)

```bash
cd backend
# Update application.properties with your MySQL credentials
mvn spring-boot:run
```

The API will be available at `http://localhost:8080`.

### 3. Frontend

```bash
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`.

---

## Core User Flow

1. User registers with email and password
2. User logs in
3. Dashboard shows statistics and next capsule to unlock
4. User creates a memory capsule (multi-step form):
   - Step 1: Memory details (title, message, mood, category, tags, location)
   - Step 2: Additional details (photo, song, quote)
   - Step 3: Unlock date (1 week, 1 month, 6 months, 1 year, or custom)
   - Step 4: Questions for future self (4 defaults + custom)
5. Capsule is locked and stored in the database
6. When the unlock date arrives, status becomes "READY"
7. User answers the same questions again (present-time responses)
8. Application displays **Past Me vs Present Me** comparison
9. Original memory is revealed
10. User saves a reflection with a growth score (1-10)

---

## Key Features

- **Glassmorphism UI** with dark navy theme and purple/indigo accents
- **JWT-based stateless authentication** with BCrypt password hashing
- **Countdown timers** for locked capsules
- **Past Me vs Present Me** answer comparison
- **Growth tracking** with visual charts and progress bars
- **Timeline view** of all capsules in chronological order
- **Responsive design** for desktop and mobile
