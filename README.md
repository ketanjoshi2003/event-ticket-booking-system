# Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **Node.js**, **Express**, **TypeScript**, **PostgreSQL**, **React**, and **Tailwind CSS** using a strict **Test-Driven Development (TDD)** workflow.

## Tech Stack

- **Backend:** Node.js, Express, TypeScript, Zod, JWT (`jsonwebtoken`), `bcryptjs`
- **Database:** PostgreSQL (`pg`) with SQL migrations and `SELECT ... FOR UPDATE` row-level locking
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Testing:** Jest, ts-jest, Supertest (backend integration tests), Vitest & React Testing Library (frontend UI tests)

## Project Structure

```
├── prompts/                  # Raw unconverted AI chat history (.jsonl)
├── docs/screenshots/         # Application screenshots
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

## Screenshots

| Sign In / Registration | Upcoming Events Dashboard |
| --- | --- |
| ![Auth View](docs/screenshots/01-auth.png) | ![Events Dashboard](docs/screenshots/02-events-dashboard.png) |

| Ticket Booking Modal | My Bookings |
| --- | --- |
| ![Booking Modal](docs/screenshots/03-booking-modal.png) | ![My Bookings](docs/screenshots/04-my-bookings.png) |

| Admin Event & Seat Management |
| --- |
| ![Admin Controls](docs/screenshots/05-admin-controls.png) |

## Test Report

All **49 tests across 5 test suites** pass (verified against PostgreSQL `event_booking_test` for the backend and `jsdom` with mocked `fetch` for the frontend).

| Layer | Runner | Scope | Suites | Tests | Duration | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Backend API | Jest + Supertest | Real PostgreSQL (`event_booking_test`) | 4 / 4 | 43 / 43 | 27.925 s | PASS |
| Frontend UI | Vitest + React Testing Library | `jsdom` with mocked `fetch` | 1 / 1 | 6 / 6 | 2.00 s | PASS |

### Backend Test Suites (`npm test` — `jest --runInBand`)

1. **`tests/bookings.test.ts` — 17 passed (14.107 s)**
   - **Authentication & Authorization**
     - ✓ returns 401 Unauthorized when booking endpoints are accessed without a token (760 ms)
     - ✓ returns 403 Forbidden when a non-admin user calls POST /api/events/:id/add-seats (716 ms)
   - **POST /api/events/:id/book**
     - ✓ books tickets, decreases seats_available, and returns 201 Created (733 ms)
     - ✓ returns 409 Conflict when requested tickets exceed seats_available (1135 ms)
     - ✓ prevents overbooking under concurrent booking requests (942 ms)
     - ✓ returns 400 Bad Request for invalid ticket count or past event (710 ms)
     - ✓ returns 404 Not Found for a non-existent event (767 ms)
     - ✓ returns 400 Bad Request for non-integer ticket count and leaves seats_available unchanged (678 ms)
   - **POST /api/events/:id/add-seats (Admin only)**
     - ✓ adds seats to an event and returns updated event (742 ms)
     - ✓ returns 400 Bad Request when seats is not a positive integer (733 ms)
     - ✓ returns 404 Not Found when adding seats to a non-existent event (811 ms)
   - **GET /api/bookings/me**
     - ✓ returns only the logged-in user's bookings with event details (788 ms)
   - **POST /api/bookings/:id/cancel**
     - ✓ cancels a booking owned by the user and restores seats_available (742 ms)
     - ✓ returns 403 Forbidden when another user attempts to cancel someone else’s booking (757 ms)
     - ✓ returns 409 Conflict when cancelling an already cancelled booking (811 ms)
     - ✓ returns 404 Not Found for a non-existent booking (835 ms)
     - ✓ returns 400 Bad Request when cancelling a booking after the event has started (898 ms)

2. **`tests/events.test.ts` — 15 passed (9.734 s)**
   - **Authentication & Authorization**
     - ✓ returns 401 Unauthorized when accessing event endpoints without a token (625 ms)
     - ✓ returns 403 Forbidden when a non-admin user attempts POST, PUT, or DELETE (608 ms)
   - **POST /api/events (Admin only)**
     - ✓ creates a new event and returns 201 Created (603 ms)
     - ✓ returns 400 Bad Request on invalid payload (626 ms)
     - ✓ returns 409 Conflict when event_code already exists (586 ms)
   - **GET /api/events (Upcoming events)**
     - ✓ returns only upcoming events ordered chronologically for authenticated users (622 ms)
   - **GET /api/events/search**
     - ✓ filters events by name, venue, and category (592 ms)
     - ✓ filters events by price range and date range (687 ms)
     - ✓ returns 400 Bad Request for invalid price range query (643 ms)
     - ✓ excludes past events by default when no startDate filter is provided (690 ms)
   - **PUT /api/events/:id (Admin only)**
     - ✓ updates an existing event and returns 200 OK (587 ms)
     - ✓ returns 404 Not Found when updating a non-existent event (672 ms)
     - ✓ returns 409 Conflict when updating an event to an existing event_code (630 ms)
   - **DELETE /api/events/:id (Admin only)**
     - ✓ deletes an existing event and returns 200 OK (631 ms)
     - ✓ returns 404 Not Found when deleting a non-existent event (604 ms)

3. **`tests/auth.test.ts` — 9 passed**
   - **POST /api/auth/register**
     - ✓ registers a new user, hashes password, and returns 201 with user and JWT token (455 ms)
     - ✓ returns 409 Conflict when email is already registered (case-insensitive) (621 ms)
     - ✓ returns 400 Bad Request when required fields are missing or invalid (323 ms)
   - **POST /api/auth/login**
     - ✓ returns 200 OK with user and JWT token for valid credentials (479 ms)
     - ✓ returns 401 Unauthorized for wrong password (433 ms)
     - ✓ returns 401 Unauthorized for non-existent email (581 ms)
     - ✓ returns 400 Bad Request when email or password is missing (374 ms)
   - **GET /api/auth/me**
     - ✓ returns 200 OK with authenticated user profile when valid Bearer token is provided (434 ms)
     - ✓ returns 401 Unauthorized when Authorization header is missing or invalid (344 ms)

4. **`tests/health.test.ts` — 2 passed**
   - **GET /api/health**
     - ✓ returns 200 OK with database connected status when DB is reachable (10 ms)
     - ✓ returns 503 Service Unavailable when database query fails (3 ms; `pool.query` mocked to reject on error-path test)

### Frontend Test Suite (`cd frontend && npm test` — `vitest run`)

1. **`frontend/src/test/App.test.tsx` — 6 passed (1056 ms)**
   - ✓ supports user registration and login forms (248 ms)
   - ✓ displays upcoming events, supports search/filter, and disables Book on sold-out or started events (163 ms)
   - ✓ allows booking tickets from an event and cancelling eligible bookings on My Bookings (197 ms)
   - ✓ shows Admin event management and add-seats controls only for admin users (115 ms)
   - ✓ displays API error alerts on failed login and failed booking (174 ms)
   - ✓ sends endDate as end-of-day timestamp when filtering by date range (159 ms)

### Business Rules Coverage Matrix

| Rule | Enforced By | Verified In |
| --- | --- | --- |
| Unique `event_code` on create & update | PostgreSQL `UNIQUE` constraint + `23505` → `409` | `tests/events.test.ts` |
| Ticket count integer ≥ 1 and ≤ `seats_available` | Zod `.int().min(1)` + `FOR UPDATE` row lock | `tests/bookings.test.ts` |
| Concurrency-safe booking (no overbooking) | PostgreSQL transaction + `SELECT ... FOR UPDATE` | `tests/bookings.test.ts` |
| No booking of past events | `date_time <= Date.now()` → `400` | `tests/bookings.test.ts` |
| Booking record captures price at booking time | `total_price = ticket_price * tickets` + `booked_at` | `tests/bookings.test.ts` |
| Cancel only by owner, before event start, once | Owner check (`403`), `date_time` check (`400`), status check (`409`) | `tests/bookings.test.ts` |
| Sold-out / started events disable booking in UI | Disabled button state in `EventsDashboard` | `frontend/src/test/App.test.tsx` |

## My AI Usage

- **AI Tool Used:** Google Antigravity CLI (`prompts/transcript_full.jsonl`).
- **How It Was Used:**
  - Followed a strict **Test-Driven Development (TDD)** workflow: wrote failing integration and UI tests first, verified failures, committed them, and then implemented the corresponding features.
  - Assisted in scaffolding the Node.js + Express + TypeScript + PostgreSQL backend, designing concurrency-safe booking transactions (`SELECT ... FOR UPDATE`), auditing business rule edge cases (rejecting cancellations after event start), and building the minimalist React + Tailwind CSS frontend and SVG brand logo.
  - All generated code was reviewed, typechecked, built, and verified locally with Jest and Vitest before committing.
- **Reflection on How AI Impacted My Workflow:**
  - **Accelerated boilerplate & full-stack scaffolding:** AI sped up setting up Express, TypeScript (`NodeNext`), PostgreSQL migrations, and minimalist Tailwind UI components so more time went into requirements and edge cases.
  - **Reinforced TDD discipline:** Writing failing tests first and reviewing AI-proposed diffs before applying them surfaced real gaps early—including rejecting cancellations after an event starts, locking rows with `SELECT ... FOR UPDATE`, and fixing TypeScript/Jest config mismatches.
  - **Verification remained essential:** AI occasionally made styling or default-config assumptions (such as an initial dark theme and a third-party co-author email), so manual code review, visual checks, and running all tests locally were critical before committing.
- **Full Raw Chat History:** Stored unconverted in [`prompts/transcript_full.jsonl`](prompts/transcript_full.jsonl).
