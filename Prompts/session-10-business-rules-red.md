# Session 10 — Business Rules Verification & Edge-Case Tests (TDD Red)

**Date:** 2026-12-11

## User Prompts

> Business rules:
> - Unique event code (adding or updating)
> - Ticket count (whole number >= 1, <= seats_available, seats unchanged on failure)
> - No past events booked
> - Booking record (user, event, tickets, total_price at booking time, booked_at, status)
> - Cancellation (only owner, only before event starts, restores seats, cannot cancel twice)

> yes

## AI Actions Summary

- Identified gap: `cancelBooking` did not reject cancelling a booking after the event start time (`date_time <= NOW()`).
- Added tests to `tests/events.test.ts` (duplicate `event_code` on `PUT /api/events/:id`) and `tests/bookings.test.ts` (non-integer ticket count leaving seats unchanged, and rejecting cancellation after event start).
- Ran `npm run typecheck` and `npm test` to confirm the TDD Red failure on past-event cancellation.

---

## Follow-up Prompt

> push

## Action Applied

- Staged and committed the failing business rule tests (`test: add failing test for rejecting cancellation after event start and business rule edge cases`), then pushed to `origin/main`.
