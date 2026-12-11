# Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **Node.js**, **Express**, **TypeScript**, **PostgreSQL**, **React**, and **Tailwind CSS** using a strict **Test-Driven Development (TDD)** workflow.

## Tech Stack

- **Backend:** Node.js, Express, TypeScript, Zod, JWT (`jsonwebtoken`), `bcryptjs`
- **Database:** PostgreSQL (`pg`) with SQL migrations and `SELECT ... FOR UPDATE` row-level locking
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Testing:** Jest, ts-jest, Supertest (backend integration tests), Vitest & React Testing Library (frontend UI tests)

## Project Structure

```
├── Prompts/                  # Logged AI session prompts & summaries
├── src/
│   ├── config/               # Environment config
│   ├── controllers/          # Express route handlers & Zod validation
│   ├── db/
│   │   ├── migrations/       # PostgreSQL SQL schema migrations
│   │   ├── migrate.ts        # Migration runner
│   │   ├── seed.ts           # Demo admin, user, and sample events seed
│   │   └── transaction.ts    # PostgreSQL transaction helper
│   ├── middlewares/          # JWT authentication & role authorization
│   ├── routes/               # Health, Auth, Events, and Bookings routers
│   ├── services/             # Business logic & atomic DB transactions
│   └── types/                # TypeScript domain interfaces
├── tests/                    # Backend TDD integration test suites
└── frontend/                 # React + Vite + Tailwind CSS client
```

## Getting Started

1. Copy `.env.example` to `.env` and configure your PostgreSQL URLs (`DATABASE_URL` and `TEST_DATABASE_URL`).
2. Install dependencies:
   ```bash
   npm install
   cd frontend && npm install && cd ..
   ```
3. Run database migrations and optional demo seed:
   ```bash
   npm run migrate
   npm run seed
   ```
   Seeded demo credentials:
   - **Admin:** `admin@eventpulse.dev` / `Admin123!`
   - **User:** `user@eventpulse.dev` / `User123!`

4. Start backend & frontend in separate terminals:
   ```bash
   # Terminal 1 (API on http://localhost:3000)
   npm run dev

   # Terminal 2 (UI on http://localhost:5173)
   cd frontend && npm run dev
   ```

## Running Tests & Typechecks

```bash
# Backend typecheck, build, and Jest tests
npm run typecheck
npm run build
npm test

# Frontend typecheck, build, and Vitest tests
cd frontend
npm run typecheck
npm run build
npm test
```

## API Endpoints

- **Health:** `GET /api/health`
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Events (Protected):**
  - `GET /api/events` (all upcoming events)
  - `GET /api/events/search` (filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`)
  - `POST /api/events` (Admin only)
  - `PUT /api/events/:id` (Admin only)
  - `DELETE /api/events/:id` (Admin only)
- **Bookings & Seats (Protected):**
  - `POST /api/events/:id/book` (`{ "tickets": 2 }`)
  - `POST /api/events/:id/add-seats` (`{ "seats": 50 }`, Admin only)
  - `GET /api/bookings/me`
  - `POST /api/bookings/:id/cancel` (Booking owner only, before event start)
