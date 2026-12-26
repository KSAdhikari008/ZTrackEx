# TrackEx Backend

This README describes the backend's current architecture, API behavior, setup, and verification commands. It documents implemented behavior rather than planned features.

## Table of Contents

- [Overview](#overview)
- [Technology and Project Structure](#technology-and-project-structure)
- [Configuration](#configuration)
- [Development](#development)
- [Request Handling and Authentication](#request-handling-and-authentication)
- [Data Model and Business Rules](#data-model-and-business-rules)
- [API Reference](#api-reference)
- [Validation and Errors](#validation-and-errors)
- [Testing](#testing)
- [Current Implementation Status](#current-implementation-status)

## Overview

The backend is a JSON REST API for TrackEx, a personal-expense tracker. It uses Express for HTTP routing and middleware, MongoDB for persistence, and Mongoose for schemas and queries. API routes are mounted under `/api`.

## Technology and Project Structure

- **Node.js** with ES modules.
- **Express 5** for the HTTP API.
- **MongoDB** and **Mongoose** for persistence.
- **JSON Web Tokens** in an HTTP-only cookie for authenticated sessions.
- **express-validator** for request validation and sanitization.
- **Vitest** and **Supertest** for tests.

| Location | Responsibility |
| --- | --- |
| `server.js` | Loads environment variables, connects to MongoDB, and starts the HTTP server |
| `src/app.js` | Configures Express, CORS, parsing, rate limiting, route mounting, and error handling |
| `src/routes/` | Defines endpoint paths and middleware order |
| `src/controllers/` | Implements authentication, expense, budget, and account operations |
| `src/models/` | Defines the User, Expense, and Budget Mongoose schemas and indexes |
| `src/middleware/` | Authentication, request validation, error handling, and rate limiting |
| `src/middleware/validators/` | Endpoint-specific request validation and sanitization |
| `src/config/` | MongoDB connection, JWT lifetime, and cookie settings |
| `src/constants/` | Expense categories and the maximum budget |
| `tests/` | Unit tests and HTTP-level tests |

## Configuration

Create a `backend/.env` file for local development. `server.js` loads it through `dotenv/config`.

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/trackex
JWT_SECRET=replace-with-a-long-random-secret
ORIGIN_URL=http://localhost:5173
ORIGIN_URL_PROD=https://your-frontend.example
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string; required to start the server |
| `JWT_SECRET` | Secret used to sign and verify session tokens; keep it private and use a strong value |
| `ORIGIN_URL` | Allowed browser origin when `NODE_ENV=development` |
| `ORIGIN_URL_PROD` | Allowed browser origin for other environments |
| `NODE_ENV` | Controls CORS origin selection, cookie security, error stack output, and the development rate limit |
| `PORT` | HTTP port; defaults to `5000` |

The server uses credentialed CORS requests. Configure the matching frontend origin and send requests with credentials enabled. In production, the authentication cookie is `Secure` and uses `SameSite=None`; in development it uses `SameSite=Strict`.

## Development

Run these commands from the `backend/` directory:

```sh
npm install
npm run dev
```

The API is available at `http://localhost:5000/api` with the default port.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the server with Nodemon |
| `npm start` | Start the server with Node.js |
| `npm test` | Run Vitest |

An optional mock-data script inserts 30 randomly generated expenses dated in the current UTC month for an existing user:

```sh
node mockdatascript.js
```

The script requires `MONGODB_URI`, a valid `MOCK_USER_ID`, and `ALLOW_MOCK_DATA=true`; it refuses to run when `NODE_ENV=production`. Use it only with a development database, as it inserts records and does not remove existing data.

## Request Handling and Authentication

`src/app.js` configures credentialed CORS, JSON and URL-encoded body parsing, cookie parsing, and a global rate limiter before mounting the API routers. Unmatched routes are passed to the shared error handler.

Registration and login verify credentials and issue a signed JWT in the `TrackEx_token` HTTP-only cookie. Tokens expire after seven days. Authenticated routes use the `authenticate` middleware, which verifies the cookie, loads the user, and attaches the user to the request. Logout clears the cookie; `GET /api/auth/me` returns the current session's user.

Rate limits are applied by IP using `express-rate-limit`:

- Global: 300 requests per 15 minutes outside development, or 1,000 in development.
- Login: 5 attempts per 5 minutes.
- Registration: 5 attempts per 15 minutes.
- Account deletion: 3 attempts per 15 minutes.

The application trusts three proxy hops for client IP handling.

## Data Model and Business Rules

| Model | Important fields and behavior |
| --- | --- |
| `User` | Unique username and email; email is stored lowercase. Passwords are stored as bcrypt hashes by registration. |
| `Expense` | Title, amount, category, date, and owning user. An index on user and date supports user-scoped date queries. |
| `Budget` | Limit, optional category, and owning user. A unique index on user and category allows at most one monthly budget (`category: null`) and one budget per category for each user. |

Supported categories are `Food`, `Rent`, `Travel`, `Shopping`, `Utilities`, `Entertainment`, `Health`, and `Others`.

Expense amounts are accepted and returned in rupees, then stored as integer paise. The API rounds to two decimal places before storing amounts. Budget limits are between 0 and `10,000,000` rupees.

Monthly expense totals and category totals use the current UTC calendar month. The sum of category budget limits is not constrained by the monthly budget limit: the monthly budget is an overall target, while category budgets help users monitor specific spending habits.

## API Reference

All routes below are prefixed with `/api`. Unless noted otherwise, routes for expenses and budgets require the authenticated session cookie.

### Authentication

| Method | Path | Request | Behavior |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | `{ "username", "email", "password" }` | Creates an account, sets the session cookie, and returns the user |
| `POST` | `/auth/login` | `{ "identifier", "password" }` | Signs in with a username or email and sets the session cookie |
| `POST` | `/auth/logout` | None | Clears the session cookie |
| `GET` | `/auth/me` | None | Returns the authenticated user |

Registration requires a 3-20 character username containing only letters, numbers, or underscores; a valid email; and an 8-64 character password containing uppercase, lowercase, numeric, and special characters.

### Expenses

| Method | Path | Request | Behavior |
| --- | --- | --- | --- |
| `GET` | `/expenses` | Optional `page`, `limit`, and `date=YYYY-MM-DD` query parameters | Returns the user's paginated expenses and total matching count; defaults to page 1 and 10 items |
| `GET` | `/expenses/month` | Optional `page` and `limit` query parameters | Returns paginated expenses and count for the current UTC month |
| `GET` | `/expenses/monthlyTotal` | None | Returns the current month's total in rupees |
| `GET` | `/expenses/monthlyByCategory` | None | Returns current-month totals grouped by category |
| `GET` | `/expenses/:id` | MongoDB expense ID | Returns one expense belonging to the user |
| `POST` | `/expenses` | `{ "title", "amount", "date?", "category?" }` | Creates an expense; date defaults to now and category defaults to `Others` |
| `PATCH` | `/expenses/:id` | One or more of `title`, `amount`, `date`, or `category` | Updates an expense belonging to the user |
| `DELETE` | `/expenses/:id` | MongoDB expense ID | Deletes an expense belonging to the user |

Expense titles are limited to 30 characters. Expense amounts must be greater than zero. Pagination limits are from 1 to 100 items.

### Budgets

| Method | Path | Request | Behavior |
| --- | --- | --- | --- |
| `GET` | `/budgets` | None | Returns the user's monthly budget; returns `404` if none exists |
| `POST` | `/budgets` | `{ "budget": number }` | Creates the monthly budget |
| `PATCH` | `/budgets` | `{ "budget": number }` | Updates the monthly budget |
| `DELETE` | `/budgets` | None | Deletes the monthly budget |
| `GET` | `/budgets/category` | None | Returns all category budgets, or an empty list |
| `POST` | `/budgets/category` | `{ "category": string, "budget": number }` | Creates a budget for the category |
| `PATCH` | `/budgets/category` | `{ "category": string, "budget": number }` | Updates the category budget |
| `DELETE` | `/budgets/category` | `{ "category": string }` | Deletes the category budget |

Category values must match one of the supported categories. Duplicate monthly or per-category budgets return `409 Conflict`; category budgets are retrieved as a collection rather than by category query parameter.

### Users and dashboards

| Method | Path | Status |
| --- | --- | --- |
| `PATCH` | `/users/username` | Route exists, but the controller handler is not implemented |
| `PATCH` | `/users/password` | Route exists, but the controller handler is not implemented |
| `DELETE` | `/users/me` | Implemented; requires authentication and the current password |

Account deletion removes the user's expenses, budgets, and account, then clears the session cookie. The `/dashboards` router is mounted but currently has no endpoints.

## Validation and Errors

Route validators use `express-validator` to check and sanitize request values. Controllers use only validated fields when reading request data. Invalid requests are passed to the shared error handler with HTTP `400` and a response shaped like:

```json
{
  "message": "Validation failed",
  "errors": [
    {
      "field": "amount",
      "message": "Amount must be greater than 0"
    }
  ]
}
```

The error handler returns a JSON `message` and `errors` array. It includes a stack trace only when `NODE_ENV=development`. Authentication failures return `401`; missing resources return `404`; duplicate accounts or budgets return `409`; rate-limited requests return `429`.

## Testing

Run the backend tests from `backend/`:

```sh
npm test -- --run
```

Tests use Vitest; HTTP-level checks use Supertest. Existing tests cover request validators, authentication middleware, expense and budget controller behavior, and account-deletion rate limiting. The test suite does not require starting the HTTP server through `server.js`.

## Current Implementation Status

Implemented API flows include account registration, login and logout; session lookup; expense CRUD and current-month summaries; monthly and category budget CRUD; and account deletion. Expense and budget operations are scoped to the authenticated user.

Username and password update handlers are placeholders, and the dashboard router currently defines no endpoints. These are implementation gaps, not available API features.
