# Test & Verification Report — Event Ticket Booking System

- **Repository Commit:** `bb1c58c` (`main`)
- **Date:** 2026-12-11
- **Total Suites:** 5 passed, 5 total (4 backend + 1 frontend)
- **Total Tests:** 46 passed, 46 total (42 backend + 4 frontend)

---

## Summary

| Layer | Runner | Scope | Suites | Tests | Duration | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Backend API | Jest + Supertest | Real PostgreSQL (`event_booking_test`) | 4 / 4 | 42 / 42 | 28.384 s | PASS |
| Frontend UI | Vitest + React Testing Library | `jsdom` with mocked `fetch` | 1 / 1 | 4 / 4 | 1.67 s | PASS |

---

## Backend Test Suites (`npm test`)

Command: `jest --runInBand`

### 1. `tests/bookings.test.ts` — 17 passed (14.107 s)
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

### 2. `tests/events.test.ts` — 14 passed (9.861 s)
- **Authentication & Authorization**
  - ✓ returns 401 Unauthorized when accessing event endpoints without a token (700 ms)
  - ✓ returns 403 Forbidden when a non-admin user attempts POST, PUT, or DELETE (610 ms)
- **POST /api/events (Admin only)**
  - ✓ creates a new event and returns 201 Created (881 ms)
  - ✓ returns 400 Bad Request on invalid payload (639 ms)
  - ✓ returns 409 Conflict when event_code already exists (628 ms)
- **GET /api/events (Upcoming events)**
  - ✓ returns only upcoming events ordered chronologically for authenticated users (601 ms)
- **GET /api/events/search**
  - ✓ filters events by name, venue, and category (657 ms)
  - ✓ filters events by price range and date range (633 ms)
  - ✓ returns 400 Bad Request for invalid price range query (619 ms)
- **PUT /api/events/:id (Admin only)**
  - ✓ updates an existing event and returns 200 OK (621 ms)
  - ✓ returns 404 Not Found when updating a non-existent event (583 ms)
  - ✓ returns 409 Conflict when updating an event to an existing event_code (685 ms)
- **DELETE /api/events/:id (Admin only)**
  - ✓ deletes an existing event and returns 200 OK (1333 ms)
  - ✓ returns 404 Not Found when deleting a non-existent event (603 ms)

### 3. `tests/auth.test.ts` — 9 passed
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

### 4. `tests/health.test.ts` — 2 passed
- **GET /api/health**
  - ✓ returns 200 OK with database connected status when DB is reachable (10 ms)
  - ✓ returns 503 Service Unavailable when database query fails (3 ms; `pool.query` mocked to reject on error-path test)

---

## Frontend Test Suite (`cd frontend && npm test`)

Command: `vitest run`

### `frontend/src/test/App.test.tsx` — 4 passed (723 ms)
- ✓ supports user registration and login forms (239 ms)
- ✓ displays upcoming events, supports search/filter, and disables Book on sold-out or started events (169 ms)
- ✓ allows booking tickets from an event and cancelling eligible bookings on My Bookings (198 ms)
- ✓ shows Admin event management and add-seats controls only for admin users (116 ms)

---

## Business Rules Coverage Matrix

| Rule | Enforced By | Verified In |
| --- | --- | --- |
| Unique `event_code` on create & update | PostgreSQL `UNIQUE` constraint + `23505` → `409` | `tests/events.test.ts` |
| Ticket count integer ≥ 1 and ≤ `seats_available` | Zod `.int().min(1)` + `FOR UPDATE` row lock | `tests/bookings.test.ts` |
| Concurrency-safe booking (no overbooking) | PostgreSQL transaction + `SELECT ... FOR UPDATE` | `tests/bookings.test.ts` |
| No booking of past events | `date_time <= Date.now()` → `400` | `tests/bookings.test.ts` |
| Booking record captures price at booking time | `total_price = ticket_price * tickets` + `booked_at` | `tests/bookings.test.ts` |
| Cancel only by owner, before event start, once | Owner check (`403`), `date_time` check (`400`), status check (`409`) | `tests/bookings.test.ts` |
| Sold-out / started events disable booking in UI | Disabled button state in `EventsDashboard` | `frontend/src/test/App.test.tsx` |
