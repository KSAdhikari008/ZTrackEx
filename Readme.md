# TrackEx — Personal Expense Tracker

TrackEx is a full-stack personal finance application that helps users record expenses, organize spending by category, and understand their financial activity over time.

**[Live Demo](https://z-track-ex.vercel.app)** · **[GitHub Repository](https://github.com/KSAdhikari008/ZTrackEx)**

> **Project status:** Actively under development. Authentication, expense CRUD, and monthly/category budget APIs are implemented. The Budgets page supports monthly and category budget management, including spending progress and over-budget indicators. The dashboard's remaining summary cards and the expense management interface are still unfinished.

### Recent updates

- Added a Light/Dark/System theme selector with saved explicit preferences and live system-preference updates across routes.
- Applied the saved or system theme before React loads to prevent a flash of the wrong theme.
- Improved authentication initialization and protected-route behavior.
- Added retry handling for server errors and rate-limit responses.
- Added a dedicated `429` rate-limit view and a `404` not-found page.
- Added `/budgets` and `/serverError` frontend routes.
- Implemented monthly and category budget management on the Budgets page, including create, update, and delete actions.
- Added monthly spending totals by category for category budget progress and over-budget indicators.

## Screenshots

| Login | Registration | Dashboard |
|:---:|:---:|:---:|
| ![Login](UI_Layout/login_desktop.png) | ![Registration](UI_Layout/register_desktop.png) | ![Dashboard](UI_Layout/3%20-%20home-page-web.png) |

Additional desktop and mobile layouts are available in [`UI_Layout`](UI_Layout/).

## Features

### Implemented

- Account registration and login using a username or email
- Logout and automatic session validation
- Create, view, update, and delete expenses
- Organize expenses across fixed spending categories
- Paginate expense lists and filter expenses by day or month
- View the current month's spending total
- Create, view, update, and delete monthly and category budgets through the API
- Manage monthly and category budgets from the Budgets page, with spending progress and over-budget indicators
- View monthly spending by category alongside category budgets
- Account deletion
- Light/dark/system theme selector with local preference persistence and device theme updates
- server-error and rate-limit pages with retry support

### In progress

- The dashboard displays a live monthly total; the other summary cards use placeholder values.
- The expense list and add/edit forms are not finished.
- Username and password update handlers are unfinished.

### Planned

- Expense list and add/edit forms
- Dashboard aggregation APIs and live data for the remaining cards
- Spending-by-category and spending-over-time charts
- Recent expense activity and advanced filtering
- Account settings, including username and password updates
- Review login and registration rate limits for users behind shared IPs or distributed attacks.

## Tech Stack

| Frontend | Backend |
|---|---|
| React 19 | Node.js |
| React Router 8 | Express 5 |
| Tailwind CSS 4 | MongoDB |
| Axios | Mongoose |
| Vite | JSON Web Tokens |
| Context API | bcrypt |
| Vitest | express-validator |
| React Testing Library | cookie-parser |
| | express-rate-limit |

**Planned UI:** Shadcn-style reusable components and Recharts or Chart.js for dashboard visualizations.

## Architecture & Design

### System Overview

TrackEx uses a client-server architecture. A React application communicates with an Express REST API over credentialed HTTP requests, and MongoDB stores users, expenses, and budgets.

The three main application layers are:

- **Frontend:** React 19 and Vite provide the user interface, React Router manages navigation, Context API manages authentication and theme state, and Axios communicates with the API.
- **Backend:** Express 5 exposes REST routes, middleware handles authentication and validation, and controllers implement application behavior.
- **Persistence:** Mongoose defines data models and MongoDB stores users, expenses, and budgets.

### Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["Frontend"]
        Browser["Browser"]
        React["React 19 + Vite"]
        Router["React Router"]
        AuthState["AuthProvider + Context API"]
        ThemeState["ThemeProvider + Context API"]
        Protected["ProtectedRoute"]
        Axios["Centralized Axios client"]
        Pages["Home / Login / Register<br/>Expenses / Budgets"]

        Browser --> React
        React --> Router
        React --> ThemeState
        Router --> AuthState
        Router --> Protected
        Router --> Pages
        ThemeState --> Pages
        AuthState --> Axios
        Protected --> Axios
        Pages --> Axios
    end

    subgraph Server["Backend"]
        Express["Express 5 REST API"]
        Middleware["CORS + Cookie Parser<br/>Global Rate Limiter"]
        Routes["Mounted routes<br/>/auth /expenses /budgets<br/>/users /categories /dashboards"]
        Security["Auth middleware<br/>JWT + HTTP-only cookie"]
        Validation["Route validators"]
        Controllers["Auth / Expense / Budget / User controllers"]
        Errors["Global centralized Express error handler"]

        Express --> Middleware
        Middleware --> Routes
        Routes --> Security
        Routes --> Validation
        Security --> Controllers
        Validation --> Controllers
        Controllers --> Errors
    end

    subgraph Data["Persistence"]
        Mongoose["Mongoose models"]
        MongoDB[("MongoDB")]
        Models["User / Expense / Budget"]

        Mongoose --> Models
        Models --> MongoDB
    end

    Axios -->|"HTTP with credentials"| Express
    Controllers --> Mongoose
```

### Request Lifecycle

1. The React frontend sends a credentialed HTTP request through the centralized Axios client.
2. Express receives the request, applies CORS, cookie parsing, and global rate limiting middleware, and dispatches it to the matching route.
3. Protected routes authenticate the user by verifying the HTTP-only JWT cookie.
4. Request validators check the request body or parameters before a controller receives the request.
5. The controller applies application logic and reads or writes Mongoose models.
6. Mongoose communicates with MongoDB and returns the result to the controller.
7. The controller returns a JSON response; any error is forwarded to the global centralized Express error handler.

### Frontend Architecture

- **React 19 and Vite:** Render the application and provide the development and build toolchain.
- **React Router:** Handles public, protected, and error routes.
- **AuthProvider and Context API:** Load the current session, expose authentication state, and provide a reusable session-validation function.
- **ThemeProvider and Context API:** Keep theme preference available across all routes and update the document when the system color preference changes.
- **ProtectedRoute:** Fails closed by allowing only explicitly authenticated users to access protected pages.
- **Centralized Axios client:** Keeps API base URLs and credentialed requests consistent across services.
- **Pages and components:** Display authentication, dashboard, expense, budget, and error states.

### Backend Architecture

- **Routes:** Map REST endpoints to controllers and apply authentication or validation middleware where required.
- **Middleware:** Handles authentication, request validation, rate limiting, CORS, cookies, and global centralized errors.
- **Controllers:** Contain route-level application logic and coordinate Mongoose operations.
- **Models:** Define the User, Expense, and Budget schemas and their database constraints.
- **Error handler:** Produces consistent API error responses and includes stack traces during development.

### Key Design Principles

- **Fail-closed authentication:** Protected content is allowed only after an explicit successful session check.
- **User data isolation:** Expense and account operations are scoped to the authenticated user.
- **Consistent API errors:** Client-facing errors are handled through shared backend and frontend error flows.
- **Server-side validation:** Request inputs are validated before controllers perform business operations.
- **Separation of concerns:** Routing, middleware, controllers, models, and error handling remain in dedicated modules.
- **Centralized HTTP configuration:** Credentialed API requests use one shared Axios instance.

### Engineering Decisions

- **Defensive session validation:** Authentication is checked again through the backend instead of trusting frontend state alone.
- **Fail-closed protected routes:** Unauthenticated, server-error, and rate-limited session states must not allow access to protected content.
- **Integer money storage:** Amounts are stored in paise to avoid floating-point errors.
- **UTC date boundaries:** Day and month calculations are consistent regardless of server locale.
- **User-scoped queries:** Every expense query is restricted to its authenticated owner.
- **HTTP-only cookies:** JWTs are kept out of JavaScript-accessible browser storage.
- **Centralized Axios client:** Keeps API configuration and cookie credentials consistent.
- **Shared category constants:** Backend constants are the single source of truth for expense categories.
- **Separation of concerns:** Routes delegate business logic to controllers.
- **Context API:** Used for authentication and theme state because both are shared across routes and components.
- **Theme persistence:** Explicit light/dark choices are stored locally; System mode follows operating-system changes. The initial theme is applied before React loads avoiding a flash of the wrong theme.

### Authentication and Security

- Login and registration have independent **IP-based rate limits**, and the global API is rate limited as well.
- Express is configured to trust **proxy hops** when deployed behind proxy infrastructure.
- Protected API routes verify the JWT and confirm that the user still exists.
- Tokens are stored in an HTTP-only cookie named `TrackEx_token`, out of reach of browser JavaScript.
- Cookies are `Secure` in production and use `SameSite=None`; local development uses `SameSite=Strict`.
- JWTs are signed with `JWT_SECRET` and expire after seven days.
- Passwords are hashed with bcrypt and never stored as plain text.
- Every expense query is scoped to the authenticated user's ID.
- CORS requires credentials and uses separate development and production origins.
- Request validation runs before controllers.


## Project structure

```text
ZTrackEx/
|-- backend/
|   |-- src/
|   |   |-- config/        # Database, cookie, and JWT configuration
|   |   |-- constants/     # Shared expense category constants
|   |   |-- controllers/   # Authentication and expense business logic
|   |   |-- middleware/    # Authentication, validation, rate limiting, errors
|   |   |-- models/        # Mongoose user, expense, and budget schemas
|   |   |-- routes/        # REST route definitions
|   |   `-- app.js         # Express middleware and route setup
|   |-- tests/             # Unit and integration tests
|   |-- server.js          # Server entry point
|   `-- package.json
|-- frontend/
|   |-- src/
|   |   |-- components/    # Shared UI components
|   |   |-- context/       # Authentication and theme contexts/providers
|   |   |-- hooks/         # Application hooks, including useAuth and useTheme
|   |   |-- pages/         # Auth, dashboard, expenses, budgets, and error pages
|   |   |-- services/      # Axios API client and auth requests
|   |   `-- utils/         # Protected routes and shared utilities
|   |-- tests/
|   `-- package.json
|-- Project-Design-Architecture/
|-- UI_Layout/
`-- Readme.md
```

## Data Model

### User

| Field | Type | Description |
|---|---|---|
| `username` | String | Required, unique, 3–20 characters |
| `email` | String | Required, unique, normalized to lowercase |
| `password` | String | Stored as a bcrypt hash |

### Expense

| Field | Type | Description |
|---|---|---|
| `title` | String | Required expense title |
| `amount` | Number | Stored as an integer in paise |
| `category` | Enum | One of the fixed category values |
| `date` | Date | Date when the expense occurred |
| `user` | ObjectId | Reference to the owning user |

**Supported categories:** `Food`, `Rent`, `Travel`, `Shopping`, `Utilities`, `Entertainment`, `Health`, `Others`

### Budget

A budget record supports either a monthly total or a category-specific limit. Monthly and category budget CRUD APIs are implemented; the budget management UI is not yet complete.

The sum of category limits is allowed to exceed the monthly limit. The monthly budget acts as a rough spending target, while category budgets help users monitor specific spending habits.

| Field | Description |
|---|---|
| `limit` | Budget limit |
| `category` | Null for a monthly budget; category name for a category budget |
| `user` | Reference to the owning user |

### Monetary precision

Expense amounts are converted from rupees to integer paise before database writes and converted back to rupees in API responses. This avoids floating-point precision issues in financial calculations.

## API Documentation

All routes are mounted under `/api`.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create an account and establish a session |
| `POST` | `/api/auth/login` | Log in with a username or email |
| `POST` | `/api/auth/logout` | Clear the authentication cookie |
| `GET` | `/api/auth/me` | Return the current authenticated user |

### Expenses

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/expenses` | Get paginated expenses with optional date filtering |
| `GET` | `/api/expenses/month` | Get the current month's expenses |
| `GET` | `/api/expenses/monthlyTotal` | Get the current month's spending total |
| `GET` | `/api/expenses/monthlyByCategory` | Get the current month's spending totals grouped by category |
| `GET` | `/api/expenses/:id` | Get one expense |
| `POST` | `/api/expenses` | Create an expense |
| `PATCH` | `/api/expenses/:id` | Update an expense |
| `DELETE` | `/api/expenses/:id` | Delete an expense |

### Budgets

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/budgets` | Get the authenticated user's monthly budget |
| `POST` | `/api/budgets` | Create a monthly budget |
| `PATCH` | `/api/budgets` | Update a monthly budget |
| `DELETE` | `/api/budgets` | Delete a monthly budget |
| `GET` | `/api/budgets/category` | Get all category budgets for the authenticated user |
| `POST` | `/api/budgets/category` | Create a category budget |
| `PATCH` | `/api/budgets/category` | Update a category budget |
| `DELETE` | `/api/budgets/category?category=Food` | Delete a category budget |

### Example request

```http
GET /api/expenses?page=1&limit=20&date=2026-10-24
```

Expenses are sorted by date descending, then by ID descending. Date filtering uses a start-of-day to start-of-next-day UTC range.

### Example response

Response shape for `GET /api/expenses?page=1&limit=20` (`amount` is returned in rupees):

```json
{
  "message": "Expenses retrieved successfully",
  "data": {
    "totalExpenses": 1,
    "expenses": [
      {
        "_id": "example-id",
        "title": "Groceries",
        "amount": 450,
        "category": "Food",
        "date": "2026-11-25T00:00:00.000Z"
      }
    ]
  }
}
```

### Other API status

| Base route | Purpose | Status |
|---|---|---|
| `/api/budgets` | Monthly and category budget management | Implemented |
| `/api/dashboards` | Dashboard aggregations | Not implemented |
| `/api/categories` | Category lookup | Not implemented; categories live in backend constants |
| `/api/users` | Account management | Account deletion implemented; username and password updates unfinished |

## Frontend Routes

| Route | Access | Status |
|---|---|---|
| `/login` | Public | Implemented |
| `/register` | Public | Implemented |
| `/` | Protected | Partial: monthly spending and budget data are live; other cards use placeholder values |
| `/expenses` | Protected | Placeholder |
| `/budgets` | Protected | Implemented: manage monthly and category budgets |
| `/serverError` | Public | Implemented |
| `*` | Public | Implemented `404` not-found page |

Protected routes verify the user's session through `/api/auth/me` before rendering.

## Error and Loading Handling

The centralized error handler returns `message` and `errors` fields, with a stack trace in development. Successful endpoints may include a `data` field; response shapes vary by endpoint. Authentication failures return suitable `401` responses.

The frontend distinguishes loading, network, authentication, authorization, and server error states, so users get appropriate guidance instead of raw server errors.

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- A local MongoDB instance or MongoDB Atlas

### 1. Clone the repository

```bash
git clone https://github.com/KSAdhikari008/ZTrackEx.git
cd ZTrackEx
```

### 2. Configure and start the backend

```bash
cd backend
npm install
cp .env.example .env
```

Set the backend environment variables:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/trackex
JWT_SECRET=replace-with-a-long-random-secret
NODE_ENV=development
ORIGIN_URL=http://localhost:5173
ORIGIN_URL_PROD=https://your-production-domain.example
```

```bash
npm run dev
```

The API runs on `http://localhost:5000` by default.

### 3. Configure and start the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

Set the frontend environment variables:

```env
VITE_API_URL=http://localhost:5000/api
VITE_API_URL_PROD=https://your-production-api.example/api
VITE_ENV=development
```

```bash
npm run dev
```

Vite prints the local application URL, normally `http://localhost:5173`.

## Development Scripts

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start the development server with Nodemon |
| `npm start` | Start the production server |
| `npm test` | Run backend tests |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run frontend tests |
| `npm run preview` | Preview the production build |

## Testing

TrackEx uses Vitest for both frontend and backend tests.

- **Backend tests** cover authentication middleware, request validators, and expense controllers.
- **Frontend tests** cover system-theme updates, navigation components, server/rate-limit error UI behavior, and category budget management.

Run the tests from the `backend` or `frontend` directory:

```bash
npm test
```

## Roadmap

- [x] Define project features and architecture
- [x] Create MongoDB models
- [x] Implement authentication with HTTP-only JWT cookies
- [x] Implement expense CRUD
- [x] Add expense pagination and date filtering
- [x] Add monthly totals
- [x] Deploy frontend and backend
- [x] Implement account deletion
- [x] Implement monthly and category budget APIs
- [x] Build monthly and category budget management interfaces
- [x] Add monthly spending totals by category
- [x] Add persisted Light/Dark/System themes with system-preference updates and dedicated error pages
- [ ] Build the expense list interface
- [ ] Build add and edit expense forms
- [ ] Implement dashboard aggregation APIs and connect the remaining cards to live data
- [ ] Add spending charts
- [ ] Implement username and password updates
- [ ] Improve automated test coverage

## Contributing

TrackEx is a learning-focused MERN project, and contributions are welcome.

1. Create a feature branch.
2. Make a focused, documented change.
3. Add or update tests for behavior changes.
4. Run the relevant test and lint commands.
5. Open a pull request describing the changes and how you verified them.

## License

License information has not been added yet.

**README last updated:** 2026-12-24
