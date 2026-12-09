# TrackEx Frontend

This README records the frontend's current design, implementation structure, and important behavior decisions. It describes what is implemented today, not every feature shown in the design plans.

## Table of Contents

- [Product and design direction](#product-and-design-direction)
- [Technology and project structure](#technology-and-project-structure)
- [Routing and authentication](#routing-and-authentication)
- [Forms and validation](#forms-and-validation)
- [API and data loading](#api-and-data-loading)
- [State and error handling](#state-and-error-handling)
- [Styling and accessibility](#styling-and-accessibility)
- [Development and verification](#development-and-verification)
- [Current implementation status](#current-implementation-status)

## Product and Design Direction

TrackEx is a personal-expense tracker. The frontend is being built around a dashboard and focused pages for authentication, expenses, and budgets. The current visual direction uses a warm amber/orange brand accent, neutral surfaces, and compact responsive layouts.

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
| `src/components/` | Shared UI components, including the navigation bar and theme selector |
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
- `/serverError` displays a retryable server/rate-limit screen.
- Any unmatched URL displays the not-found page.

`AuthProvider` wraps the application and checks the current session with `GET /auth/me` when it starts. The shared user state has explicit statuses for loading, authenticated, unauthenticated, server error, and rate limited. This prevents protected content from rendering while the initial session check is still in progress.

`ProtectedRoute` allows access only after authentication. Unauthenticated users are sent to `/login`, with their original location retained so they can be returned after signing in. The login and registration pages also redirect users who are already authenticated.

The Axios client sends requests with `withCredentials: true`; authentication is handled through the backend's cookie-based session flow. The frontend does not store an authentication token in `localStorage`. The only current use of `localStorage` is remembering the visual theme.

## Forms and Validation

Login and registration use **uncontrolled inputs**. On submit, each handler reads the values with the browser's `FormData` API. This keeps simple submit-only fields out of React state; React state is reserved for UI state such as loading and displayed errors.

Basic input constraints use native HTML attributes (`required`, `minLength`, and `maxLength`). Registration additionally checks that the password and confirmation match, then omits `confirmPassword` from the API payload. The backend remains responsible for authoritative validation.

There is no React Hook Form dependency in the current implementation. Controlled inputs or a form library would make sense if forms gain live validation, dependent fields, or other behavior that needs to update as the user types.

## API and Data Loading

`src/services/api.js` creates the shared Axios client. It selects its base URL from Vite environment variables:

- `VITE_API_URL` for the non-production configuration.
- `VITE_API_URL_PROD` when `VITE_ENV` is set to `"production"`.

The client also enables credentialed requests. Authentication endpoint functions are kept in `src/services/authService.js` (`register`, `login`, `logout`, and `authMe`) instead of embedding those endpoint details in the forms.

The dashboard currently requests the monthly expense total and budget in parallel. It uses `Promise.allSettled` so one failed request does not prevent the other result from being shown. Errors are translated into user-facing messages, with network, authorization, rate-limit, timeout, and server failures distinguished where applicable.

## State and Error Handling

- Authentication and theme state are shared because multiple routes and components need them.
- Form loading/errors and dashboard results/errors are local to their pages.
- Loading, empty/not-set, and error states should be represented explicitly rather than treating a failed request as successful data.
- Authentication-check failures distinguish an unauthenticated session from a server failure or rate limit; the latter cases lead to the server-error screen.
- API failures are surfaced to the user. Unexpected/server failures are also logged to the console to aid debugging.

This keeps page-specific state local while making session and theme preferences available across routes.

## Styling and Accessibility

Global styles and the initial design tokens are in `src/index.css`. CSS variables define brand, background, text, border, typography, and radius values; Tailwind theme aliases make selected tokens available as utility classes.

`ThemeProvider` in `src/context/ThemeProvider.jsx` wraps the application in `src/main.jsx`, so theme changes apply on every route, including login and registration. It initializes from the `theme` local-storage key when an explicit `light` or `dark` choice exists; otherwise, it uses the operating-system preference. The inline script in `index.html` applies that initial choice before React loads to reduce flashes of the wrong theme.

When the selected mode is `system`, the provider listens for operating-system color-scheme changes and updates the document theme. Choosing `light` or `dark` persists that override; choosing `system` removes it. The theme selector is a labelled dropdown in the navigation bar, with the active choice indicated by a check icon.

Forms use explicit labels associated with their inputs. Interactive icon buttons have accessible labels, and dashboard status/error content uses live or alert semantics where appropriate.

## Development and Verification

Run these commands from the `frontend/` directory:

```sh
npm install
npm run dev
```

Set the API URL environment variables used by `src/services/api.js` in a local Vite environment file before connecting to the backend. Do not put credentials or other secrets in frontend environment variables; values prefixed with `VITE_` are included in browser code.

Available scripts:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest |

## Current Implementation Status

The implemented flows include route-level authentication, session restoration, protected routing, app-wide theme switching with system preference updates, and the initial dashboard requests for monthly spending and budget.

The expenses and budgets pages are currently placeholders. Several dashboard sections (including category breakdowns and recent transactions) still display static sample content rather than data from the API. These are known implementation gaps, not completed features.
