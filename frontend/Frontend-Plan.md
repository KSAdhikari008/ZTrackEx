

## frontend/
├── src/
│   ├── components/
│   │   ├── ui/                 # shadcn components live here (button, card, dialog...)
│   │   ├── ExpenseCard.jsx
│   │   ├── CategoryBar.jsx
│   │   └── AddExpenseForm.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Transactions.jsx
│   │   ├── Budgets.jsx
│   │   ├── Login.jsx
│   │   └── Settings.jsx
│   ├── layouts/
│   │   └── DashboardLayout.jsx # sidebar + top bar wrapper shared across pages
│   ├── hooks/
│   │   ├── useExpenses.js      # data-fetching hooks (e.g. wrapping React Query)
│   │   └── useMediaQuery.js
│   ├── services/
│   │   ├── api.js              # base axios/fetch instance (baseURL, interceptors, auth headers)
│   │   ├── expenseService.js
│   │   ├── budgetService.js
│   │   ├── dashboardService.js
│   │   └── authService.js
│   │   └── utils.js
│   ├── context/                # or store/ if using Zustand/Redux
│   │   └── AuthContext.jsx
│   ├── App.jsx                 # routes defined here (react-router)
│   ├── main.jsx                # React entry point
│   └── index.css               # Tailwind base + global styles
├── public/
├── .env                        # e.g. VITE_API_URL
├── tailwind.config.js
├── package.json
└── vite.config.js              # (assuming Vite, common for React apps now)

# NOTES:

- Whether you keep frontend/backend in one repo (monorepo) or two separate repos is up to you — for a solo MVP, one repo with two folders is simpler to manage.

## /services:
The services/ folder (sometimes called api/ instead) is where you put the actual functions that talk to your backend — one function per API call, organized by resource. Centralize your fetch calls here (getExpenses(), createExpense(), getDashboardSummary()) rather than scattering fetch() calls inside components. Makes it trivial to add auth headers, handle errors consistently, or swap base URLs between dev/prod.


### Example:

// services/api.js
  import axios from 'axios';

  const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  export default api;

// services/expenseService.js
  import api from './api';

  export const getExpenses = (params) => api.get('/expenses', { params });
  export const getExpenseById = (id) => api.get(`/expenses/${id}`);
  export const createExpense = (data) => api.post('/expenses', data);
  export const updateExpense = (id, data) => api.put(`/expenses/${id}`, data);
  export const deleteExpense = (id) => api.delete(`/expenses/${id}`);

// services/dashboardService.js
  import api from './api';

  export const getDashboardSummary = (month) =>
    api.get('/dashboard', { params: { month } });

### Benfits of havign this layer, instead of calling fetch/axios directly inside components:

Single source of truth per endpoint — if the /expenses URL or its params ever change, you fix it in one place, not in every component that happened to fetch expenses.
Components stay clean — they call getExpenses(filters) and don't care about HTTP verbs, headers, or base URLs.
Easy to swap or mock — for testing, or if you ever switch from REST to GraphQL, you only touch services/, not every component.
Pairs well with Hooks and react query.

## /hooks

- hooks/ — if you use React Query (recommended for this kind of app — handles caching, loading states, refetching automatically), wrap each API call in a custom hook like useExpenses(filters). Keeps components clean and avoids manual useEffect + useState boilerplate for every fetch.

/services pairs naturally with hooks — your hooks/useExpenses.js (React Query or plain useState/useEffect) calls into services/expenseService.js, not raw axios:

// hooks/useExpenses.js
  import { useQuery } from '@tanstack/react-query';
  import { getExpenses } from '../services/expenseService';

  export function useExpenses(filters) {
    return useQuery({
      queryKey: ['expenses', filters],
      queryFn: () => getExpenses(filters),
    });
  }

## /constants
** Since you're not using a monorepo-shared-constants setup necessarily. Instead of hardcoding the list on the frontend at all, expose a small endpoint:

GET /api/categories

...that just returns the array from your single backend constants file. Your React dropdown fetches this on mount instead of importing a local copy. Now there's truly only one source of truth (the backend file), and the frontend never has its own copy to go stale.

it's realistic practice for something you'll do constantly in real apps — the frontend asking the backend for reference/lookup data instead of hardcoding it. It also means if you ever move to the custom-user-categories v2 feature, this endpoint just evolves naturally into "return default + user's custom categories" instead of you having to rip out a hardcoded frontend array later. **


# Error Handling
Error Handles approach - check Phase-2 -> React L1 -> Laoding & Error Handling. 

## Frontend Setup:
    - For delete user. show a confirmation dialog, ask for the password, and on success clear your local auth state and redirect to the login page.
 
### Later in frontend-desing 

  - add gestures/animation when a btn/link is touched/click for better interactivity in mobile, like what happens when a btn is cliked in an app.
    - give all the possbile number of pages, keep minimal nums of pages. I am thinking
        - login/register
        - dashboard/home
        - expense list page (pagination)
        - expense detials modal/drawer/page ( clicking on the expense on the list page)
        - expense edit modal/drawer/page ( sperate or one single page for edit and details both)

    - Brainstorm about what the features and details  should be there in the expense list page.
        - Where do we keep the filter option for category and date range, in the expense list page or somewhere else?
        - Do we show all the expense ever done in a pagination type layout or infinite scroll?
        - Should it  also have a summary/bar showing total expenses and budget status. 
        - How should the expense list look like, what info and how much info should it show about each expense, should it be a card or a list item, what info should be shown in the list item, should there be options to view details, edit, or delete each expense on the list page or just leave a edit/pencil option that options the expense detials modal where the use can take further actions, answer as if this is the expense schema 
        ``{
            name: {
                type: String,
                required: true,
                trim: true
            },
            amount: {
                type: Number,
                required: true,
                min: 0
            },
            category: {
                type: String,
                enum: ["Food", "Rent", "Travel", "Shopping", "Utilities", "Entertainment", "Health", "Other"],
                default: "Other"
            },
            date: {
                type: Date,
                default: Date.now
            },
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true
            }
        }, { timestamps: true } ``
        . How will the mobile view and desktop differ.Give ui image.




