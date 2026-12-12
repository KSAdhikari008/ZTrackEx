# Manual QA Checks

## Budgets - unexpected loading error

### Purpose

Verify the UI when the monthly-total request resolves with malformed data,
causing the `catch` block in `src/pages/Budgets.jsx` to execute.


#### In `src/pages/Budgets.jsx`:

Temporarily replace:
```jsx
api.get("/expenses/monthlyTotal"),
```
with:
```jsx
Promise.resolve({ data: {} }),
```
becomes:
```jsx
const [monthTotal, monthBudget] = await Promise.allSettled([
  Promise.resolve({ data: {} }),
  api.get("/budgets/")
]);
```

### Steps
1. Reload `/budgets`.
2. Wait for loading to finish.
3. Confirm the general error and Retry button appear.

### Expected result
- Limit: `-/-`
- Spent: `-/-`
- Remaining: `-/-`
- General message: `Unable to load the monthly budget. Please try again.`
- Retry button: visible
