# Session 08 — Bookings & Seat Management Tests (TDD Red)

**Date:** 2026-12-11

## User Prompts

> Bookings (Protected):
> POST /api/events/:id/book: Book tickets for an event. The request body carries the number of tickets, e.g. { "tickets": 2 }, and seats available decrease by that amount.
> POST /api/events/:id/add-seats: Add seats to an event, e.g. { "seats": 50 } (Admin only).
> GET /api/bookings/me: View the logged-in user's bookings.
> POST /api/bookings/:id/cancel: Cancel a booking (only the user who made it).
> Each event must have a unique ID, event code, name, venue, category (e.g., concert, conference, sports, theatre), date and time, ticket price, and number of seats available.

> yes

## AI Actions Summary

- Presented proposed `tests/bookings.test.ts` for review before writing files.
- Created `tests/bookings.test.ts` covering auth/role guards, ticket booking, overbooking prevention under concurrent requests, adding seats (admin only), viewing user bookings, and booking cancellation with seat restoration.
- Ran `npm run typecheck` and `npm test` to verify TDD Red failures.

---

## Follow-up Prompt

> push

## Action Applied

- Staged and committed `tests/bookings.test.ts` and `Prompts/session-08-bookings-red.md` (`test: add failing booking, seat management, and cancellation tests`), then pushed to `origin/main`.
