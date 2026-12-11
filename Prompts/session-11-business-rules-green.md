# Session 11 — Business Rule Fix: Reject Cancellation After Event Start (TDD Green)

**Date:** 2026-12-11

## User Prompt

> yes

## AI Actions Summary

- Updated `cancelBooking` in `src/services/booking.service.ts` to lock and check `events.date_time` and throw `400` if the event has already started.
- Ran `npm run typecheck`, `npm run build`, and `npm test` to verify all 42 tests pass.

---

## Follow-up Prompt

> push

## Action Applied

- Staged and committed the business rule fix (`fix: reject booking cancellation after event start time`), then pushed to `origin/main`.
