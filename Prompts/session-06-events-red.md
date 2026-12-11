# Session 06 — Events API Tests (TDD Red)

**Date:** 2026-12-11

## User Prompts

> Events (Protected):
> POST /api/events: Add a new event (Admin only).
> GET /api/events: View a list of all upcoming events.
> GET /api/events/search: Search for events by name, venue, category, date range, or price range.
> PUT /api/events/:id: Update an event's details (Admin only).
> DELETE /api/events/:id: Delete an event (Admin only).

> yes

## AI Actions Summary

- Presented proposed `tests/events.test.ts` for review before writing files.
- Created `tests/events.test.ts` covering authentication/role guards (`401`/`403`), `POST /api/events`, `GET /api/events` (upcoming only), `GET /api/events/search` (name, venue, category, date range, price range), `PUT /api/events/:id`, and `DELETE /api/events/:id`.
- Ran `npm run typecheck` and `npm test` to verify the TDD Red failures.

---

## Follow-up Prompt

> push

## Action Applied

- Staged and committed `tests/events.test.ts` and `Prompts/session-06-events-red.md` (`test: add failing protected events CRUD and search tests`), then pushed to `origin/main`.
