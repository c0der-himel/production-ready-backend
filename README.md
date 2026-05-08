# backend-v0

A production-ready Node.js authentication backend built with Express 5, TypeScript, MongoDB, and JWT-based session management. Designed as a solid starting point for any app that needs robust user auth out of the box — secure password handling, email verification, refresh-token rotation, structured logging, and a fully typed validation layer.

## Features

- **Authentication & Sessions** — Email/password registration with email verification, JWT access tokens, and refresh-token rotation backed by a sessions collection.
- **Type-safe validation** — All request bodies, params, and environment variables validated with [Zod](https://zod.dev) v4.
- **Security defaults** — `helmet`, `cors` with credentials, rate limiting, request size limits, and bcrypt password hashing.
- **Structured logging** — `pino` + `pino-http` with pretty output in development.
- **Centralized error handling** — Custom `AppError` class with a single error middleware.
- **Testing** — Vitest with integration tests via `supertest` against a real MongoDB test database.
- **Developer experience** — ESLint v10, Prettier, Husky + lint-staged pre-commit hooks, full pre-push verification.

## Tech Stack

| Layer      | Choice                               |
| ---------- | ------------------------------------ |
| Runtime    | Node.js (ESM)                        |
| Language   | TypeScript 6                         |
| Framework  | Express 5                            |
| Database   | MongoDB via Mongoose 9               |
| Validation | Zod 4                                |
| Auth       | jsonwebtoken + bcrypt                |
| Logging    | pino, pino-http                      |
| Testing    | Vitest, supertest                    |
| Tooling    | ESLint, Prettier, Husky, lint-staged |

## Project Structure

```
src/
├── app.ts                 # Express app: middleware, routes, error handlers
├── server.ts              # Bootstrap: DB connect + HTTP listener
├── config/
│   ├── env.ts             # Zod-validated environment config
│   ├── database.ts        # Mongoose connection
│   └── logger.ts          # Pino logger
├── middlewares/
│   ├── validate.middleware.ts
│   ├── error.middleware.ts
│   └── not-found.middleware.ts
├── modules/
│   ├── auth/              # Routes, controllers, services, validation
│   ├── user/              # User model + helpers
│   └── session/           # Refresh-token sessions
└── utils/                 # asyncHandler, cookies, crypto, password, AppError
tests/
├── setup.ts
└── integration/           # End-to-end HTTP tests
```

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB 6+ (local or hosted)

### Installation

```bash
git clone <repo-url>
cd backend-v0
npm install
cp .env.example .env
# fill in MONGODB_URI, ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET (≥32 chars)
npm run dev
```

Generate strong secrets:

```bash
openssl rand -base64 48
```

### Environment Variables

| Variable                               | Required | Default       | Notes                                   |
| -------------------------------------- | -------- | ------------- | --------------------------------------- |
| `NODE_ENV`                             | no       | `development` | `development` \| `test` \| `production` |
| `PORT`                                 | no       | `5000`        |                                         |
| `MONGODB_URI`                          | **yes**  | —             |                                         |
| `CLIENT_URL`                           | **yes**  | —             | Frontend origin (CORS + emails)         |
| `LOG_LEVEL`                            | no       | `info`        | pino levels                             |
| `ACCESS_TOKEN_SECRET`                  | **yes**  | —             | Min 32 chars                            |
| `ACCESS_TOKEN_EXPIRES_IN`              | no       | `15m`         |                                         |
| `REFRESH_TOKEN_SECRET`                 | **yes**  | —             | Min 32 chars                            |
| `REFRESH_TOKEN_EXPIRES_IN_REMEMBER_ME` | no       | `30d`         |                                         |
| `REFRESH_TOKEN_EXPIRES_IN_DEFAULT`     | no       | `1d`          |                                         |

## API Endpoints

Base path: `/api`

| Method | Path                            | Description                        |
| ------ | ------------------------------- | ---------------------------------- |
| GET    | `/health`                       | Health check                       |
| POST   | `/api/auth/register`            | Create account + send verification |
| GET    | `/api/auth/verify-email/:token` | Confirm email                      |

> More endpoints (login, logout, refresh, forgot/reset password, change password) are in development — schemas are already defined in `src/modules/auth/auth.validation.ts`.

## Scripts

| Command                    | Purpose                                        |
| -------------------------- | ---------------------------------------------- |
| `npm run dev`              | Start dev server with hot reload (`tsx watch`) |
| `npm run build`            | Compile TypeScript to `dist/`                  |
| `npm start`                | Run compiled production build                  |
| `npm run typecheck`        | Type check without emitting                    |
| `npm run lint`             | Lint sources                                   |
| `npm run lint:fix`         | Lint and auto-fix                              |
| `npm run format`           | Format with Prettier                           |
| `npm run format:check`     | Verify formatting                              |
| `npm test`                 | Run all Vitest suites                          |
| `npm run test:watch`       | Watch mode                                     |
| `npm run test:coverage`    | Run with coverage                              |
| `npm run test:integration` | Integration tests only                         |
| `npm run check`            | typecheck + lint + format:check + test         |
| `npm run setup:husky`      | One-time Husky install                         |

## Testing

Integration tests use a separate MongoDB database configured in `.env.test` (`auth_backend_test` by default). Tests run against the real Express app via `supertest` — no service-level mocks.

```bash
npm test
npm run test:integration
npm run test:coverage
```

## Code Quality

- **Husky pre-commit** — runs `lint-staged` (ESLint + Prettier on staged files).
- **Husky pre-push** — runs the full `npm run check` pipeline.
- **ESLint** — strict TypeScript rules with `typescript-eslint`.
- **Prettier** — enforced formatting for `.ts`, `.js`, `.json`, `.md`, `.yml`.

## Production Deployment

```bash
npm ci --omit=dev
npm run build
NODE_ENV=production node dist/server.js
```

Recommended:

- Run behind a reverse proxy (Nginx/Caddy) terminating TLS.
- Set `trust proxy` in Express if behind a proxy (required for accurate rate-limit IPs).
- Use a process manager (PM2, systemd, or container orchestrator).
- Ship logs to an aggregator (Loki, Datadog, etc.) — pino outputs JSON in production.
- Rotate `ACCESS_TOKEN_SECRET` / `REFRESH_TOKEN_SECRET` periodically.

## License

ISC
