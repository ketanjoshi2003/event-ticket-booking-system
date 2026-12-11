# Session 01 — Core Setup Initialization

**Date:** 2026-12-11

## User Prompt

> we are going to build an Event Ticket Booking System create a Event Ticket Booking System folder in my workspace folder we will use node express with typescript and for DB postgress sql we will build this assement project in TDD work flow we will first build test according to requirement and then build the feature this project will be pushed to git hub repo so ask me to commit after buiding test and running them make sure they fail and then commit them only then we will build the feture and repeate this proccess until its complete with attractive frontend and UI in give appropriate commit message name leave two line and add antigravity as co author if i use ais help for the code all the session text of used AI will be added to Prompts folder in root directory so first lets initialize the core setup and start

## AI Actions Summary

- Created project directory `/home/ketan/workspace/Event Ticket Booking System` and initialized Git (`main` branch).
- Configured Node.js + Express + TypeScript (`package.json`, `tsconfig.json`).
- Configured PostgreSQL connection pool (`src/db/pool.ts`) and environment configuration (`src/config/env.ts`, `.env.example`).
- Configured Jest + `ts-jest` + Supertest (`jest.config.ts`).
- Added base Express app (`src/app.ts`) and server entrypoint (`src/server.ts`).
- Added `.gitignore`, `README.md`, and `Prompts/session-01-core-setup.md`.

---

## Follow-up Prompt

> theres depreation error in this line "moduleResolution": "Node",

## Fix Applied

- Updated `tsconfig.json` to `"module": "NodeNext"` and `"moduleResolution": "NodeNext"` (eliminating the `node10` deprecation warning).
- Updated relative TypeScript imports in `src/db/pool.ts` and `src/server.ts` to use `.js` specifiers for `NodeNext`.
- Replaced `jest.config.ts` with `jest.config.js` (avoiding `ts-node` requirement) and added `moduleNameMapper` for `.js` extension resolution in Jest.
- Added `tests/.gitkeep` so Jest initializes cleanly before the first TDD Red test is added.

---

## Follow-up Prompt

> https://github.com/ketanjoshi2003/event-ticket-booking-system.git commit and push on this

## Action Applied

- Added remote `origin` (`https://github.com/ketanjoshi2003/event-ticket-booking-system.git`).
- Committed initial core setup with `Co-authored-by: Antigravity <antigravity@google.com>` and pushed `main` to `origin`.
