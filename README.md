# Event Ticket Booking System

An assessment project built with **Node.js**, **Express**, **TypeScript**, and **PostgreSQL** following a strict **Test-Driven Development (TDD)** workflow.

## Tech Stack

- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL (`pg`)
- **Validation:** Zod
- **Testing:** Jest, ts-jest, Supertest

## Project Structure

```
├── Prompts/          # AI session prompt logs
├── src/
│   ├── config/       # Environment configuration
│   ├── db/           # PostgreSQL connection pool & migrations
│   ├── app.ts        # Express application setup
│   └── server.ts     # HTTP server entrypoint
├── tests/            # Jest / Supertest suites (TDD Red -> Green)
├── .env.example
├── jest.config.js
├── package.json
└── tsconfig.json
```

## Getting Started

1. Copy `.env.example` to `.env` and set your PostgreSQL connection strings.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run typecheck / build / tests:
   ```bash
   npm run typecheck
   npm test
   ```
