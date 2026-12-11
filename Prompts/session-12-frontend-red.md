# Session 12 — Frontend Setup & TDD Red Tests

**Date:** 2026-12-11

## User Prompts

> Technology: You must use HTML5, CSS3, Tailwind, and ReactUser registration and login forms.
> A dashboard or homepage to display all upcoming events.
> Functionality to search and filter events.
> A "Book" button on each event that lets the user choose how many tickets to book. The button should be disabled if the event is sold out or has already started.
> A "My Bookings" page listing the logged-in user's bookings, with a "Cancel" button on bookings that can still be cancelled.
> (For Admin Users) Forms/UI to add, update, and delete events, and to add seats.

> ok

## AI Actions Summary

- Created `frontend/` React + TypeScript + Vite + Tailwind CSS v4 project shell.
- Added Vitest + React Testing Library failing tests (`frontend/src/test/App.test.tsx`) covering Auth forms, Events dashboard & search/filters, Book modal & sold-out/started disabled state, My Bookings & Cancel rules, and Admin CRUD/add-seats UI.
- Installed dependencies and verified TDD Red failures with `npm test`.

---

## Follow-up Prompt

> push

## Action Applied

- Staged and committed the `frontend/` project setup and failing UI tests (`test: initialize React + Tailwind frontend and add failing UI tests`), then pushed to `origin/main`.
