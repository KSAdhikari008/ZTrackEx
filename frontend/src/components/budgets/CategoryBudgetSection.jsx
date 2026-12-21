import axios from "axios";
import { useEffect, useState } from "react";
import api from "../../services/api";
import CategoryBudget from "./CategoryBudget";
import { category } from "../../../../backend/src/constants/category";
import { MAX_BUDGET } from "../../../../backend/src/constants/budget.js";
import { formatCurrency } from "../../utils/conversion";


function isValidBudget(budget) {
  return Boolean(
    budget &&
    typeof budget._id === "string" &&
    category.includes(budget.category) &&
    typeof budget.limit === "number" &&
    Number.isFinite(budget.limit)
  );
}

function getBudgetErrorMessage(error) {
  if (!axios.isAxiosError(error)) {
    return "An unexpected error occurred. Please try again.";
  }

  if (!error.response) {
    return error.request
      ? "Unable to connect to the server. Check your connection and try again."
      : "The request could not be sent. Please try again.";
  }

  const { status, data } = error.response;

  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You don't have permission to view this information.";
  if (status === 408 || status === 504) return "The request timed out. Please try again.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  if (status >= 500) return "The server encountered a problem. Please try again later.";
  if (typeof data?.message === "string") return data.message;

  return "The request failed. Please try again.";
}

function getBudgetValue(formData) {
  const rawBudget = formData.get("budget");
  if (typeof rawBudget !== "string" || rawBudget.trim() === "") return null;

  const budget = Number(rawBudget);
  return Number.isFinite(budget) && budget >= 0 && budget <= MAX_BUDGET ? budget : null;
}

function CategoryBudgetSection() {
  const [budgets, setBudgets] = useState(null);
  const [spendingByCategory, setSpendingByCategory] = useState({});
  const [loading, setLoading] = useState(true);
  const [budgetError, setBudgetError] = useState("");
  const [spendingError, setSpendingError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addingBudget, setAddingBudget] = useState(false);
  const [addError, setAddError] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [savingCategory, setSavingCategory] = useState(null);
  const [editErrors, setEditErrors] = useState({});
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleteErrors, setDeleteErrors] = useState({});

  useEffect(() => {
    let cancelled = false;

    async function loadCategoryBudgets() {
      setLoading(true);
      setBudgetError("");
      setSpendingError("");

      const [budgetResult, spendingResult] = await Promise.allSettled([
        api.get("/budgets/category"),
        api.get("/expenses/monthlyByCategory"),
      ]);

      if (cancelled) return;

      if (budgetResult.status === "fulfilled") {
        const loadedBudgets = budgetResult.value.data?.data?.budgets;
        if (Array.isArray(loadedBudgets) && loadedBudgets.every(isValidBudget)) {
          setBudgets(loadedBudgets);
        } else {
          setBudgetError("The server returned an invalid category budget response.");
        }
      } else {
        setBudgetError(getBudgetErrorMessage(budgetResult.reason));
      }

      if (spendingResult.status === "fulfilled") {
        const totals = spendingResult.value.data?.data?.categoryTotals;
        if (Array.isArray(totals) && totals.every(total =>
          total &&
          category.includes(total.category) &&
          typeof total.totalSpent === "number" &&
          Number.isFinite(total.totalSpent)
        )) {
          setSpendingByCategory(Object.fromEntries(
            totals.map(({ category, totalSpent }) => [category, totalSpent])
          ));
        } else {
          setSpendingError("The server returned invalid monthly spending totals.");
        }
      } else {
        setSpendingError(getBudgetErrorMessage(spendingResult.reason));
      }

      setLoading(false);
    }

    loadCategoryBudgets();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function handleAddBudget(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const category = formData.get("category");
    const budget = getBudgetValue(formData);

    if (typeof category !== "string" || !category) {
      setAddError("Choose a category.");
      return;
    }
    if (budget === null) {
      setAddError(`Enter a budget between ${formatCurrency(0)} and ${formatCurrency(MAX_BUDGET)}.`);
      return;
    }

    setAddingBudget(true);
    setAddError("");

    try {
      const response = await api.post("/budgets/category", { category, budget });
      const createdBudget = response.data.data.budget;
      if (!isValidBudget(createdBudget) || createdBudget.category !== category) {
        setAddError("The server returned an invalid category budget.");
        return;
      }
      setBudgets(previous => [...previous, createdBudget].sort((a, b) => a.category.localeCompare(b.category)));
      setShowAddForm(false);
    } catch (error) {
      setAddError(getBudgetErrorMessage(error));
    } finally {
      setAddingBudget(false);
    }
  }

  async function handleUpdateBudget(event, category) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const budget = getBudgetValue(formData);

    if (budget === null) {
      setEditErrors(previous => ({ ...previous, [category]: `Enter a budget between ${formatCurrency(0)} and ${formatCurrency(MAX_BUDGET)}.` }));
      return;
    }

    setSavingCategory(category);
    setEditErrors(previous => ({ ...previous, [category]: "" }));

    try {
      const response = await api.patch("/budgets/category", { category, budget });
      const updatedBudget = response.data.data.budget;
      if (!isValidBudget(updatedBudget) || updatedBudget.category !== category) {
        setEditErrors(previous => ({ ...previous, [category]: "The server returned an invalid category budget." }));
        return;
      }
      setBudgets(previous => previous.map(item => item.category === category ? updatedBudget : item));
      setEditingCategory(null);
    } catch (error) {
      setEditErrors(previous => ({ ...previous, [category]: getBudgetErrorMessage(error) }));
    } finally {
      setSavingCategory(null);
    }
  }

  async function handleDeleteBudget(category) {
    setDeletingCategory(category);
    setDeleteErrors(previous => ({ ...previous, [category]: "" }));

    try {
      await api.delete("/budgets/category", { data: { category } });
      setBudgets(previous => previous.filter(item => item.category !== category));
      setEditingCategory(null);
    } catch (error) {
      setDeleteErrors(previous => ({ ...previous, [category]: getBudgetErrorMessage(error) }));
    } finally {
      setDeletingCategory(null);
    }
  }

  // filter out categories that already have a budget assigned to them
  const availableCategories = category.filter(category =>
    !budgets?.some(budget => budget.category === category)
  );
  console.log(availableCategories);

  return (
    <section className="category-budget-section flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="py-1.5 px-2 text-lg font-semibold tracking-tight md:text-xl">Category Budgets</h2>
        <button
          type="button"
          className="theme-hover rounded-lg px-3 py-2 text-sm font-medium text-trackex-theme md:text-base disabled:text-text-muted disabled:cursor-not-allowed"
          onClick={() => {
            setShowAddForm(previous => !previous);
            setAddError("");
          }}
          disabled={loading || addingBudget || Boolean(budgetError) || availableCategories.length === 0}
        >
          {showAddForm ? "Cancel" : "Add budget"}
        </button>
      </div>

      {showAddForm && availableCategories.length > 0 && (
        <form
          className="flex flex-col gap-3 rounded-xl border border-border bg-bg-card p-4 shadow-cards"
          onSubmit={handleAddBudget}
        >
          <label htmlFor="new-category-budget-category" className="text-sm font-medium">Category</label>
          <select
            id="new-category-budget-category"
            name="category"
            className="w-full rounded-lg border border-border bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-trackex-theme md:text-base"
            disabled={addingBudget}
            required
          >
            {availableCategories.map(category => <option key={category} value={category}>{category}</option>)}
          </select>
          <label htmlFor="new-category-budget-limit" className="text-sm font-medium">Budget limit</label>
          <input
            id="new-category-budget-limit"
            name="budget"
            type="number"
            min="0"
            max={MAX_BUDGET}
            step="0.01"
            className="w-full rounded-lg border border-border bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-trackex-theme md:text-base"
            disabled={addingBudget}
            required
          />
          {addError && <span role="alert" className="text-xs text-red-600 dark:text-red-400 md:text-sm">{addError}</span>}
          <button
            type="submit"
            className="w-fit rounded-lg bg-trackex-theme px-4 py-2 text-sm font-medium text-white hover:text-white md:text-base"
            disabled={addingBudget}
          >
            {addingBudget ? "Saving..." : "Save budget"}
          </button>
        </form>
      )}

      {loading
        ? <p role="status" className="rounded-xl border border-border bg-bg-card p-4 text-base text-text-secondary">Loading category budgets...</p>
        : budgetError
          ? <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-border bg-bg-card p-4 text-sm text-red-600 shadow-cards dark:text-red-400">
              <span>{budgetError}</span>
              <button
                type="button"
                className="theme-hover shrink-0 text-trackex-theme"
                onClick={() => setReloadKey(previous => previous + 1)}
              >
                Try again
              </button>
            </div>
          : <>
              {spendingError && (
                <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-border bg-bg-card p-3 text-sm text-red-600 shadow-cards dark:text-red-400">
                  <span>Monthly spending could not be loaded: {spendingError}</span>
                  <button
                    type="button"
                    className="theme-hover shrink-0 text-trackex-theme"
                    onClick={() => setReloadKey(previous => previous + 1)}
                  >
                    Try again
                  </button>
                </div>
              )}
              {budgets.length === 0
                ? <div className="rounded-xl border border-border bg-bg-card p-5 text-center shadow-cards">
                    <p className="text-sm text-text-secondary md:text-base">No category budgets yet. Add one to start tracking your category spending.</p>
                  </div>
                : <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
                    {budgets.map(budget => (
                      <CategoryBudget
                        key={budget._id}
                        budget={budget}
                        spent={spendingByCategory[budget.category] ?? 0}
                        spendingUnavailable={Boolean(spendingError)}
                        isEditing={editingCategory === budget.category}
                        saving={savingCategory === budget.category}
                        saveError={editErrors[budget.category]}
                        deleting={deletingCategory === budget.category}
                        deleteError={deleteErrors[budget.category]}
                        onEdit={() => {
                          setEditingCategory(budget.category);
                          setEditErrors(previous => ({ ...previous, [budget.category]: "" }));
                        }}
                        onCancelEdit={() => {
                          setEditingCategory(null);
                          setEditErrors(previous => ({ ...previous, [budget.category]: "" }));
                        }}
                        onSave={event => handleUpdateBudget(event, budget.category)}
                        onDelete={() => handleDeleteBudget(budget.category)}
                      />
                    ))}
                  </div>}
            </>}
    </section>
  );
}

export default CategoryBudgetSection;
