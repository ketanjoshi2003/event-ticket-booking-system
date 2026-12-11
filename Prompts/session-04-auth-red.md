# Session 04 — User Registration & Login Tests (TDD Red)

**Date:** 2026-12-11

## User Prompts

> what does this mean  Cycle 2: Database schema/migrations

> so a dummy db ?

> ok lets write test for user registration and login

> ok

## AI Actions Summary

- Explained PostgreSQL dev vs test databases (`event_booking_dev` and `event_booking_test`) and SQL migrations.
- Showed proposed `tests/auth.test.ts` covering `POST /api/auth/register`, `POST /api/auth/login`, and `GET /api/auth/me` before creating any file.
- Created `tests/auth.test.ts` upon user approval and ran `npm test` to verify TDD Red failure.

---

## Follow-up Prompt

> push

## Action Applied

- Staged and committed `tests/auth.test.ts` and `Prompts/session-04-auth-red.md` (`test: add failing user registration, login, and profile tests`), then pushed to `origin/main`.
