# TrackEx Frontend

This README records the frontend's current design, implementation structure, and important behavior decisions. It describes what is implemented today, not every feature shown in the design plans.

## Table of Contents

- [Product and design direction](#product-and-design-direction)
- [Technology and project structure](#technology-and-project-structure)
- [Routing and authentication](#routing-and-authentication)
- [Forms and validation](#forms-and-validation)
- [API and data loading](#api-and-data-loading)
- [Dashboard and budget page](#dashboard-and-budget-page)
- [State and error handling](#state-and-error-handling)
- [Styling and accessibility](#styling-and-accessibility)
- [Development and verification](#development-and-verification)
- [Current implementation status](#current-implementation-status)

## Product and Design Direction

TrackEx is a personal-expense tracker. The frontend is organized around a dashboard and focused pages for authentication, expenses, and budgets. The Budgets page supports monthly and category budget management, while the expenses page and several dashboard sections are still in progress. The current visual direction uses a warm amber/orange brand accent, neutral surfaces, and compact responsive layouts.

The interface uses a mobile-friendly layout that expands for wider screens. Tailwind utility classes handle most component styling; page-specific layout rules live alongside the page when needed (for example, the dashboard grid in `src/pages/Home.css`).

Design mockups and broader product plans are in the repository's `UI_Layout/` and `Project-Design-Architecture/` folders. Treat them as planned direction; some depicted features are not implemented yet.

## Technology and Project Structure

- **React 19** for the UI, with **Vite** for development and production builds.
- **React Router** for client-side navigation.
- **Tailwind CSS 4** for utility styling, integrated through the Vite plugin.
- **Axios** for HTTP requests.
- **Vitest** and **React Testing Library** for frontend tests.

Current source organization:

| Location | Responsibility |
| --- | --- |
| `src/pages/` | Route-level screens: home/dashboard, login, registration, expenses, budgets, and error pages |
| `src/components/` | Shared UI, including navigation, theme selection, budget sections/cards, and reusable UI primitives |
| `src/context/` | Shared authentication and theme state with their providers |
| `src/hooks/` | Reusable access to shared state through `useAuth` and `useTheme` |
| `src/services/` | Shared Axios client and authentication API calls |
| `src/utils/` | Route guard and small shared helpers, such as currency formatting |
| `tests/` | Frontend component tests |

Authentication and theme preferences are shared through React context. Page-specific state (loading, errors, and dashboard data) stays in the page that uses it.

## Routing and Authentication

Routes are declared in `src/App.jsx`:

- `/login` and `/register` are public authentication pages.
- `/`, `/expenses`, and `/budgets` are inside the protected-route group.
- `/budgets` renders the monthly and category budget management sections.
- `/expenses` is currently a placeholder page.
- `/serverError` displays a retryable server/rate-limit screen.
- Any unmatched URL displays the not-found page.

`AuthProvider` wraps the application and checks the current session with `GET /auth/me` when it starts. The shared user state has explicit statuses for loading, authenticated, unauthenticated, server error, and rate limited. This prevents protected content from rendering while the initial session check is still in progress.

`ProtectedRoute` allows access only after authentication. Unauthenticated users are sent to `/login`, with their original location retained so they can be returned after signing in. The login and registration pages also redirect users who are already authenticated.

The Axios client sends requests with `withCredentials: true`; authentication is handled through the backend's cookie-based session flow. The frontend does not store an authentication token in `localStorage`. The only current use of `localStorage` is remembering the visual theme.

## Forms and Validation

Login and registration use **uncontrolled inputs**. On submit, each handler reads the values with the browser's `FormData` API. This keeps simple submit-only fields out of React state; React state is reserved for UI state such as loading and displayed errors.

Basic input constraints use native HTML attributes (`required`, `minLength`, and `maxLength`). Registration additionally checks that the password and confirmation match, then omits `confirmPassword` from the API payload. The backend remains responsible for authoritative validation.

There is no React Hook Form dependency in the current implementation. Controlled inputs or a form library would make sense if forms gain live validation, dependent fields, or other behavior that needs to update as the user types.

The monthly and category budget forms also read submitted values with `FormData`. They validate the entered amount as a finite number within the configured budget range before sending it. Category budgets additionally require a selected category. These frontend checks provide quick feedback; backend validation remains authoritative.

## API and Data Loading

`src/services/api.js` creates the shared Axios client. It selects its base URL from Vite environment variables:

- `VITE_API_URL` for the non-production configuration.
- `VITE_API_URL_PROD` when `VITE_ENV` is set to `"production"`.

The client also enables credentialed requests. Authentication endpoint functions are kept in `src/services/authService.js` (`register`, `login`, `logout`, and `authMe`) instead of embedding those endpoint details in the forms.

### Dashboard and budget page

The dashboard requests `GET /expenses/monthlyTotal` and `GET /budgets/` in parallel. It uses `Promise.allSettled` so one failed request does not prevent the other result from being shown. The monthly total and remaining monthly budget are live; the month-over-month comparison, top category, category breakdown, and recent transactions are still static sample content.

The `/budgets` page is composed of `MonthlyBudgetSection` and `CategoryBudgetSection`:

- The monthly section loads the monthly expense total and monthly budget independently. Users can add, edit, and delete their monthly budget. When both values are available, the section shows the amount remaining and a progress indicator.
- The category section loads `GET /budgets/category` and `GET /expenses/monthlyByCategory` in parallel. It lists category budgets alongside spending for the current month, and supports adding, editing, and deleting a category budget. Each card shows budget usage and an over-budget warning when applicable.
- Category budget create and update requests send `{ category, budget }` to `/budgets/category`. Delete requests send the category in the request body. The GET endpoint returns all category budgets for the authenticated user; it does not take a category query parameter.
- Monthly spending totals are provided by `/expenses/monthlyByCategory`. If spending data is unavailable, category cards show it as unavailable rather than presenting a failed request as zero spending.

Both budget sections represent loading and request errors in the UI and can reload data after relevant actions. Category budget responses are checked before being used so malformed server data is surfaced as an error.

## State and Error Handling

- Authentication and theme state are shared because multiple routes and components need them.
- Form loading/errors and dashboard results/errors are local to their pages.
- Monthly and category budget data, edit state, and operation errors are local to their respective budget sections.
- Loading, empty/not-set, and error states should be represented explicitly rather than treating a failed request as successful data.
- Authentication-check failures distinguish an unauthenticated session from a server failure or rate limit; the latter cases lead to the server-error screen.
- Budget data requests are handled independently where possible, allowing available data to render when another request fails.
- API failures are surfaced to the user. Unexpected/server failures are also logged to the console to aid debugging.

This keeps page-specific state local while making session and theme preferences available across routes.

## Styling and Accessibility

Global styles and the initial design tokens are in `src/index.css`. CSS variables define brand, background, text, border, typography, and radius values; Tailwind theme aliases make selected tokens available as utility classes.

`ThemeProvider` in `src/context/ThemeProvider.jsx` wraps the application in `src/main.jsx`, so theme changes apply on every route, including login and registration. It initializes from the `theme` local-storage key when an explicit `light` or `dark` choice exists; otherwise, it uses the operating-system preference. The inline script in `index.html` applies that initial choice before React loads to reduce flashes of the wrong theme.

When the selected mode is `system`, the provider listens for operating-system color-scheme changes and updates the document theme. Choosing `light` or `dark` persists that override; choosing `system` removes it. The theme selector is a labelled dropdown in the navigation bar, with the active choice indicated by a check icon.

Forms use explicit labels associated with their inputs. Interactive icon buttons have accessible labels, and dashboard/budget status and error content uses live or alert semantics where appropriate. Budget progress indicators include labels, and delete actions use confirmation dialogs.

## Development and Verification

Run these commands from the `frontend/` directory:

```sh
npm install
npm run dev
```

Set the API URL environment variables used by `src/services/api.js` in a local Vite environment file before connecting to the backend. For local development, the values typically look like:

```env
VITE_ENV=development
VITE_API_URL=http://localhost:5000/api
VITE_API_URL_PROD=https://your-production-api.example/api
```

Do not put credentials or other secrets in frontend environment variables; values prefixed with `VITE_` are included in browser code.

Available scripts:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest |

## Current Implementation Status

Implemented flows include route-level authentication, session restoration, protected routing, app-wide theme switching with system preference updates, live dashboard monthly spending and budget values, and a budget page for monthly/category budget management with current-month spending progress.

The expenses page is still a placeholder. On the dashboard, the month-over-month comparison, top category, category breakdown, and recent transactions still display static sample content rather than API data. These are known implementation gaps, not completed features.

Frontend tests cover theme behavior, navigation, server/rate-limit error UI, and category budget flows including adding, updating, deleting, spending display, and overspending.

**README last updated:** 2026-12-24
