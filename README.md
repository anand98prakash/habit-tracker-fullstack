# Habit Tracker with Local Calendar Streaks (MongoDB Edition)

A production-minded, full-stack Habit Tracker application engineered to track habits and streaks strictly based on each user's **local calendar day**, completely eliminating server timezone bias and UTC offset errors. Built with **MongoDB & Mongoose**.

---

## Key Features

- **IANA Timezone Awareness**: Every user has an assigned IANA timezone (e.g. `Asia/Kolkata`, `America/New_York`, `Europe/London`). The backend determines the user's current local date (`YYYY-MM-DD`) based on their timezone regardless of UTC server time.
- **Local Day Streak Calculation**: Streaks are calculated using discrete calendar day sequences rather than elapsed 24-hour periods.
- **Date Storage as String**: `CheckIn.localDate` is stored strictly as a date-only string (`"YYYY-MM-DD"`). It represents a calendar day, not a timestamp or instant in time.
- **Backfilling Past Dates**: Users can backfill missed check-ins for past local dates, automatically updating both current and longest streaks.
- **Future Date Validation**: Check-ins for future local dates are strictly rejected by the backend with HTTP `400 FUTURE_DATE`.
- **Duplicate Prevention**: Database-level MongoDB compound unique index (`{ habitId: 1, localDate: 1 }`) prevents duplicate check-ins for the same local calendar day, returning HTTP `409 DUPLICATE_CHECKIN`.
- **Stateless JWT Authentication**: Secure password hashing with bcrypt, JWT authorization tokens, Zod schema validation, and strict user ownership verification on all habit/check-in queries.
- **Modern React Dashboard**: Responsive Vite + React + TypeScript + Tailwind CSS UI with auto-detected browser timezone, live streak counters, loading states, and explicit error messaging.

---

## Technology Stack

- **Frontend**: React 18, Vite, TypeScript, React Router v6, Axios, Tailwind CSS, Lucide Icons.
- **Backend**: Node.js, Express.js, TypeScript, JWT (`jsonwebtoken`), `bcryptjs`, Zod, `date-fns`, `date-fns-tz`.
- **Database**: MongoDB with Mongoose ODM.
- **Testing**: Vitest, Supertest, `mongodb-memory-server` (in-memory MongoDB engine for isolated automated testing).

---

## Architecture & Timezone Model

```
+-------------------------------------------------------------------------+
|                              CLIENT (React)                             |
|  - Auto-detects browser IANA timezone (e.g., Asia/Kolkata)              |
|  - Sends date strings in 'YYYY-MM-DD' format                            |
|  - Centralized Axios client with JWT Bearer header interceptor          |
+-------------------------------------------------------------------------+
                                    |
                                    v
+-------------------------------------------------------------------------+
|                             EXPRESS BACKEND                             |
|  - Auth Middleware: Extracts authenticated user & IANA timezone         |
|  - Timezone Utility (server/src/utils/timezone.ts):                     |
|      * getCurrentLocalDate(userTimezone) -> 'YYYY-MM-DD'                |
|      * convertInstantToLocalDate(Date, userTimezone) -> 'YYYY-MM-DD'    |
|  - Pure Streak Service (server/src/services/streak.service.ts):         |
|      * Calculates current & longest streak on calendar dates            |
+-------------------------------------------------------------------------+
                                    |
                                    v
+-------------------------------------------------------------------------+
|                            MONGODB DATABASE                             |
|  - User Document (_id, name, email [unique], passwordHash, timezone)    |
|  - Habit Document (_id, userId [index], name)                           |
|  - CheckIn Document (_id, habitId [index], localDate ["YYYY-MM-DD"])    |
|  - UNIQUE INDEX ({ habitId: 1, localDate: 1 })                          |
+-------------------------------------------------------------------------+
```

### Local Calendar Day Logic

1. **User Timezone Storage**: Each user document stores a valid IANA timezone identifier (e.g. `Asia/Kolkata`, `America/New_York`).
2. **Authoritative Server Determination**: When a check-in is requested, the backend converts the current UTC instant to the user's local date string (`YYYY-MM-DD`) using `date-fns-tz` and `Intl.DateTimeFormat`.
   - *Example*: At `2026-08-24 18:45 UTC`, a user in `Asia/Kolkata` (+05:30) is at `2026-08-25 00:15 IST`. The backend evaluates local today as `2026-08-25`.
3. **Database Date Storage**: `CheckIn.localDate` is stored as a `String` (`"YYYY-MM-DD"`), storing only the calendar date without time or timezone offset distorting the value.
4. **Duplicate Safeguard**: The `{ habitId: 1, localDate: 1 }` unique compound index guarantees that a habit can have at most one check-in per local calendar day.
5. **Future Date Safeguard**: Submissions where `requestedLocalDate > userCurrentLocalDate` are rejected with HTTP `400 FUTURE_DATE`.
6. **Calendar Day Streaks**: Streaks compare consecutive string dates (`YYYY-MM-DD`), not elapsed hours (`24 * 60 * 60` seconds).

---

## Streak Calculation Algorithm

Streak calculations are handled by a pure, testable service (`server/src/services/streak.service.ts`):

- **Longest Streak**: Evaluates all sorted unique check-in dates for a habit and finds the maximum length of consecutive calendar day sequences (`date[i] === date[i-1] + 1 day`).
- **Current Streak**:
  1. If **today** (`userCurrentLocalDate`) is checked in: counts backwards through consecutive preceding days starting from today.
  2. If **today** is not checked in, but **yesterday** (`userCurrentLocalDate - 1 day`) is checked in: counts backwards starting from yesterday (streak remains active).
  3. If neither today nor yesterday is checked in: `currentStreak = 0`.

---

## Database Design (Mongoose Models)

### User Model (`server/src/models/User.ts`)
| Field | Type | Attributes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key |
| `name` | String | Required |
| `email` | String | Required, Unique, Lowercase |
| `passwordHash` | String | Required, Select: false |
| `timezone` | String | Valid IANA timezone |
| `createdAt` | Date | Timestamps true |
| `updatedAt` | Date | Timestamps true |

### Habit Model (`server/src/models/Habit.ts`)
| Field | Type | Attributes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key |
| `userId` | ObjectId | Ref: 'User', Required, Indexed |
| `name` | String | Required, Trimmed |
| `createdAt` | Date | Timestamps true |
| `updatedAt` | Date | Timestamps true |

### CheckIn Model (`server/src/models/CheckIn.ts`)
| Field | Type | Attributes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key |
| `habitId` | ObjectId | Ref: 'Habit', Required, Indexed |
| `localDate` | String | Required ("YYYY-MM-DD") |
| `createdAt` | Date | Created timestamp |

**Indexes**: `{ habitId: 1, localDate: 1 }` with `{ unique: true }`, `{ userId: 1 }`, `{ email: 1 }` unique.

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user with IANA timezone.
- `POST /api/auth/login` - Log in and obtain JWT token.
- `GET /api/auth/me` - Fetch authenticated user details.

### Habits & Dashboard
- `GET /api/habits` - Retrieve user habits with computed streaks.
- `POST /api/habits` - Create a new habit.
- `GET /api/dashboard` - Dashboard summary with habits, current streaks, longest streaks, and `checkedInToday` flags.

### Check-Ins
- `POST /api/habits/:habitId/check-ins` - Record a check-in for today or a backfilled past date (`{ "date": "YYYY-MM-DD" }`).
- `GET /api/habits/:habitId/check-ins` - List check-in history for a habit.

---

## Error Codes & Standardized Responses

All API errors return a uniform JSON schema:

```json
{
  "error": "ERROR_CODE",
  "message": "Human-readable explanation"
}
```

| HTTP Status | Error Code | Description |
| :--- | :--- | :--- |
| 400 | `VALIDATION_ERROR` | Request payload failed Zod schema validation. |
| 400 | `FUTURE_DATE` | Cannot check in for a date beyond the user's local today. |
| 401 | `UNAUTHORIZED` | Missing, invalid, or expired JWT token. |
| 403 | `FORBIDDEN` | Access denied. |
| 404 | `HABIT_NOT_FOUND` | Resource does not exist or belongs to another user. |
| 409 | `DUPLICATE_CHECKIN` | Check-in already exists for this habit and local calendar day (MongoDB E11000). |
| 409 | `EMAIL_EXISTS` | Account with this email address already exists. |

---

## Project Structure

```
habit-tracker/
├── client/                     # Vite + React + TypeScript Frontend
│   ├── src/
│   │   ├── components/        # HabitCard, HabitFormModal, Navbar, ProtectedRoute
│   │   ├── context/           # AuthContext (user state & token persistence)
│   │   ├── pages/             # Dashboard, Login, Register
│   │   ├── services/          # api.ts (Centralized Axios client)
│   │   ├── types/             # TypeScript definitions
│   │   ├── App.tsx            # Route configuration
│   │   └── main.tsx
│   └── package.json
├── server/                     # Node.js + Express + Mongoose Backend
│   ├── src/
│   │   ├── config/            # database.ts (Mongoose connection)
│   │   ├── controllers/       # Auth, Habit, CheckIn, Dashboard controllers
│   │   ├── middleware/        # Auth middleware, Error handling middleware
│   │   ├── models/            # User, Habit, CheckIn Mongoose models
│   │   ├── routes/            # REST API route definitions
│   │   ├── services/          # Auth, Habit, CheckIn, pure Streak services
│   │   ├── utils/             # Centralized Timezone, JWT, Error utilities
│   │   ├── validators/        # Zod request validators
│   │   ├── __tests__/         # Vitest unit & integration test suite (with MongoMemoryServer)
│   │   ├── app.ts
│   │   └── server.ts
│   └── package.json
├── README.md
├── .env.example
├── .gitignore
└── package.json                # Root orchestration package.json
```

---

## Environment Variables

Copy `.env.example` to `server/.env`:

```ini
PORT=5000
MONGODB_URI="mongodb://localhost:27017/habittracker"
JWT_SECRET="super-secret-jwt-key-change-in-production-12345"
CLIENT_URL="http://localhost:5173"
```

---

## Setup & Running Instructions

### 1. Install Dependencies
From the root directory:

```bash
# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Run Automated Test Suite
Automated tests use `mongodb-memory-server` and run in complete isolation without requiring an external MongoDB instance:

```bash
cd server
npm run test
```

### 3. Build Production Artifacts

```bash
# From root directory:
npm run build
```

### 4. Run Development Servers

```bash
# Server (Backend on http://localhost:5000):
cd server && npm run dev

# Client (Frontend on http://localhost:5173):
cd client && npm run dev
```

---

## Edge Cases Handled

1. **UTC vs Local Day Crossing**: Verified that a UTC timestamp late in the day (e.g. `18:45 UTC`) maps to the next local day in `Asia/Kolkata` (`+05:30` -> `00:15 IST`), preventing premature day resets or incorrect check-in rejections.
2. **Asia/Kolkata & America/New_York Midnight Boundaries**: Explicit tests for `23:59:59` vs `00:00:00` transitions across DST changes.
3. **Today Unchecked vs Yesterday Checked**: Ensures users don't lose their streak on a new day before having a chance to complete their habit for today.
4. **Duplicate Protection via Mongo Index**: Compound index `{ habitId: 1, localDate: 1 }` prevents double-submitting check-ins.
5. **Cross-User Authorization**: Users are strictly isolated; attempting to check in or access another user's habit ID yields a `404 HABIT_NOT_FOUND` error.
