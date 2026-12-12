# Evently — Event Ticket Booking System

A full-stack event ticket booking application built with React, Tailwind CSS, Node.js, Express, and MySQL.

## Features

- User registration and login with bcrypt password hashing and JWT authentication.
- Public upcoming-event listing and search/filter by name, venue, category, date and price (API supports all filters).
- Admin-only event creation, update, deletion and seat additions.
- Authenticated ticket booking with whole-number validation, availability checks and transactional seat updates.
- Booking history and owner-only cancellation before event start.
- Booking price is snapshotted at booking time.
- MySQL schema with unique event codes and relational constraints.

## Technology

- Frontend: React, Vite, Tailwind CSS, Axios
- Backend: Node.js, Express
- Database: MySQL 8+
- Authentication: JWT and bcryptjs
- Tests: Node's built-in test runner (starter unit tests)

## Prerequisites

Install Node.js LTS, npm, MySQL Server and Git.

## Setup

### 1. Database

Start MySQL and run the SQL script:

```bash
mysql -u root -p < backend/database/schema.sql
```

### 2. Backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set your local MySQL password and a long random JWT secret.

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

### 3. Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`.

Optional: create `frontend/.env` with `VITE_API_URL=http://localhost:5000/api`.

## API routes

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Public |
| GET | `/api/events/search` | Public |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |
| POST | `/api/events/:id/book` | Logged-in user |
| GET | `/api/events/bookings/me` | Logged-in user |
| POST | `/api/events/bookings/:id/cancel` | Booking owner |

All protected routes require `Authorization: Bearer <token>`.

## Create an admin account

Registration intentionally creates ordinary users only. To promote a trusted local account, register normally and run this SQL command:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

Log out and log back in so the JWT contains the updated role. Never expose an admin credential or database console in a deployed environment.

## Tests

```bash
cd backend
npm test
```

The included starter tests validate ticket-count rules. Before assessment submission, expand the suite with database-backed integration tests for authentication, duplicate event codes, admin authorization, booking concurrency, seat restoration, ownership, and cancellation boundaries. Use a separate disposable test database.

## TDD and Git workflow

The assessment asks for a visible Red-Green-Refactor history. Do not claim tests were written first if they were not. For each new behavior:
1. Add a failing test and commit it (`test: ...`).
2. Implement the smallest change and commit it (`feat: ...`).
3. Refactor while keeping tests green (`refactor: ...`).

This starter repository is a baseline; create your own fresh assessment repository and make your own commits as you work through and verify each feature.

## Screenshots

Save genuine screenshots of your running application in `screenshots/` and embed them here, for example:

```md
![Event dashboard](screenshots/dashboard.png)
```

## My AI Usage

AI tools were used as development support during this project. They helped with exploring implementation approaches, understanding technical concepts, debugging issues, and improving code structure.

The development process involved reviewing the generated suggestions, understanding the implementation, and making changes based on the project requirements.

AI assistance helped improve development efficiency and provided useful guidance during problem-solving. However, testing, code verification, and understanding the final implementation remain important responsibilities throughout the development process.

The focus was on using AI as a supporting tool while developing practical full-stack development skills.

## Important assessment notes

- Review and test all code before submission.
- The current UI provides registration/login, event listing/search, booking, booking history, and a basic admin create-event form.
- The API implements admin update/delete/add-seat operations, but corresponding admin UI controls still need to be added.
- Search API supports date and price filters; the current UI exposes text and category filters.
- Add comprehensive automated API/database tests and capture a real test report before submission.
- Do not submit this starter unchanged. Understand the code, improve it, run it locally, and ensure your commit history accurately reflects your work.

