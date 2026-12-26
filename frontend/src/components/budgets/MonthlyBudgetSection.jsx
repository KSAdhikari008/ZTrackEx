import axios from "axios";
import { useEffect, useState } from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import { TriangleAlert, Wallet } from "lucide-react";
import api from "../../services/api";
import { formatCurrency } from "../../utils/conversion";
import { MAX_BUDGET } from "../../../../backend/src/constants/budget.js";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "../ui/progress"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog"
import { Button } from "../ui/button"



function getBudgetErrorMessage(error) {
  if (!axios.isAxiosError(error)) {
    return "An unexpected error occurred. Please try again.";
  }

  if (!error.response) {
    return error.request
      ? "Unable to connect to the server. Check your connection and try again."
      : "The request could not be sent. Please try again.";
  }

  const { status } = error.response;

  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You don't have permission to view this information.";
  if (status === 404) return "Couldn't fetch the requested information.";
  if (status === 408 || status === 504) return "The request timed out. Please try again.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  if (status >= 500) return "The server encountered a problem. Please try again later.";

  return "The request failed. Please try again.";
}

function MonthlyBudgetSection() {
  const [monthlyTotal, setMonthlyTotal] = useState(null);
  const [monthlyBudget, setMonthlyBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [budgetErrors, setBudgetErrors] = useState({});
  const [reloadKey, setReloadKey] = useState(0);
  const [showBudgetForm, setShowBudgetForm] = useState({visible: false, operation: null});
  const [savingBudget, setSavingBudget] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [deletingBudget, setDeletingBudget] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadMonthlyBudget() {
      setLoading(true);
      setBudgetErrors({});
      setMonthlyTotal(null);
      setMonthlyBudget(null);

      try {
        const [monthTotal, monthBudget] = await Promise.allSettled([
          api.get("/expenses/monthlyTotal"),
          api.get("/budgets/")
        ]);

        if (cancelled) return;

        if (monthTotal.status === "fulfilled") {
          setMonthlyTotal(monthTotal.value.data.data.totalExpenses);
        } else {
          setBudgetErrors(prev => ({...prev,monthlyTotal: getBudgetErrorMessage(monthTotal.reason)}));
        }

        if (monthBudget.status === "fulfilled") {
          setMonthlyBudget(monthBudget.value.data.data.budget.limit);
        } else {
          setBudgetErrors(prev => ({...prev,monthlyBudget: getBudgetErrorMessage(monthBudget.reason)}));
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Unexpected monthly budget loading error:", error);
          setBudgetErrors(prev => ({...prev,general: "Unable to load the monthly budget. Please try again."}));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadMonthlyBudget();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function handleSetBudget(event, operation) {
    event.preventDefault();
    const rawBudget = new FormData(event.currentTarget).get("budget");
    const budget = typeof rawBudget === "string" && rawBudget.trim() !== "" ? Number(rawBudget) : NaN;

    if (!Number.isFinite(budget) || budget < 0 || budget > MAX_BUDGET) {
      setSaveError(`Enter a budget between ${formatCurrency(0)} and ${formatCurrency(MAX_BUDGET)}.`);
      return;
    }
    setSavingBudget(true);
    setSaveError("");
    
    try {
      if(operation === "add"){
        const response = await api.post("/budgets/", { budget });
        setMonthlyBudget(response.data.data.budget.limit);
      }else if(operation === "edit"){
        const response = await api.patch("/budgets/", { budget });
        setMonthlyBudget(response.data.data.budget.limit);
      }
      setShowBudgetForm({visible: false, operation: null});
      setBudgetErrors(prev => ({ ...prev, monthlyBudget: undefined }));
    } catch (error) {
      setSaveError(getBudgetErrorMessage(error));
    } finally {
      setSavingBudget(false);
    }
  }

  async function deleteMonthlyBudget() {
    setDeletingBudget(true);
    setDeleteError("");

    try{
      await api.delete("/budgets/");
      setReloadKey(prev => prev + 1);
    }catch(error){
      setDeleteError(getBudgetErrorMessage(error));
    } finally {
      setDeletingBudget(false);
      setShowBudgetForm(false);
    }
  }

  const remaining = monthlyBudget !== null && monthlyTotal !== null
    ? monthlyBudget - monthlyTotal
    : null;
  const isOverBudget = !loading
    && !budgetErrors.monthlyBudget
    && !budgetErrors.monthlyTotal
    && monthlyBudget !== null
    && monthlyTotal !== null
    && monthlyTotal > monthlyBudget;

  const progressValue = monthlyBudget !== null && monthlyTotal !== null
      ? monthlyBudget > 0
        ? Math.min(100, Math.max(0, (monthlyTotal / monthlyBudget) * 100))
        : monthlyTotal > 0 ? 100 : 0
      : 0;

  const progressIndicatorClassName =
    progressValue < 50
      ? "bg-green-500"
      : progressValue < 80
        ? "bg-amber-500"
        : "bg-red-500";

    // is true if budget not set/found (404).
    const budgetNotSet = budgetErrors.monthlyBudget === "Couldn't fetch the requested information.";

  return (
    <section className="monthly-budget w-full rounded-xl border border-border bg-bg-card p-3 shadow-cards md:p-4">
      <div className="flex justify-between gap-2 md:items-center">
          <h2 className=" pl-1.5 md:pl-2.5 flex items-center gap-2 text-lg font-semibold tracking-tight md:gap-3 md:text-xl">
            <Wallet aria-hidden="true" className="h-4 w-4  shrink-0 text-trackex-theme md:h-5 md:w-5" />
            Monthly B`udget
          </h2>
          {!loading && budgetNotSet
                ? <span>
                    <button className="theme-hover rounded-lg px-3 py-2 text-sm font-medium text-trackex-theme md:text-base" onClick={() => setShowBudgetForm({visible: true, operation: "add"})}>
                      Add budget
                    </button>
                  </span>
                : monthlyBudget !== null &&
                   <div className="flex gap-2">
                      <button className="theme-hover flex h-9 w-9 items-center justify-center rounded-lg border-2 border-border-contrast" onClick={() => setShowBudgetForm({visible: true, operation: "edit"})}>
                        <FiEdit2 aria-hidden="true" size={16} />
                      </button>
                      <AlertDialog>
                        <AlertDialogTrigger render={<Button variant="outline" className={"theme-hover hover:bg-inherit h-9 w-9 rounded-lg border-2 border-border-contrast p-0"}>
                          <FiTrash2 aria-hidden="true" size={16} />
                        </Button>}/>
                        <AlertDialogContent className="border border-border bg-bg-card text-text-primary shadow-cards">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-lg font-semibold text-text-primary">Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription className="text-sm leading-relaxed text-text-secondary">
                              This action cannot be undone. This will permanently delete your budget.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="border-border bg-bg-secondary">
                            <AlertDialogCancel className="border-border bg-bg-primary text-text-primary hover:bg-bg-card hover:text-text-primary">Cancel</AlertDialogCancel>
                            <AlertDialogAction className="flex items-center gap-2 bg-red-600 text-white hover:bg-red-700 hover:text-white" onClick={deleteMonthlyBudget}>
                              <FiTrash2 aria-hidden="true" size={16} />
                              {deletingBudget ? "deleting..." : "Delete"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
          }
      </div>
      {deleteError && <div role="alert" className="flex justify-end text-xs text-red-600 dark:text-red-400 md:text-sm"><span>Failed to delete budget</span></div>}
      {showBudgetForm.visible && (
          <form className="mt-4 flex flex-col gap-3 rounded-xl border border-border bg-bg-secondary p-3 md:p-4" onSubmit={(e)=>{handleSetBudget(e, showBudgetForm.operation)}}>
            <input
              id="monthly-budget"
              name="budget"
              type="number"
              min="0"
              max={MAX_BUDGET}
              step="0.01"
              aria-label="Monthly budget"
              autoFocus
              defaultValue={showBudgetForm.operation === "edit" ? monthlyBudget : undefined}
              className="w-full rounded-lg border border-border bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-trackex-theme md:text-base"
              disabled={savingBudget}
              required
            />
            {saveError && <span role="alert" className="text-xs text-red-600 dark:text-red-400 md:text-sm">{saveError}</span>}
            <div className="flex gap-2">
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-trackex-theme px-4 py-2 text-sm font-medium text-white hover:text-white md:text-base"
                disabled={savingBudget}
              >
                {savingBudget ? "Saving..." : "Save budget"}
              </button>
              <button 
                type="button"
                className="theme-hover rounded-lg border border-border px-4 py-2 text-sm md:text-base"
                onClick={() => {
                  setShowBudgetForm({visible: false, operation: null});
                  setSaveError("");
                }}
                disabled={savingBudget}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      <div className="mt-2 flex flex-col p-3 gap-3 md:py-5 rounded-xl border border-border bg-bg-secondary md:mt-4">
        <div className="flex justify-between items-center gap-2 md:gap-4">
          <div className="budget-limit flex-1 flex flex-col items-center min-w-0  ">
            <span className="text-xs font-medium text-trackex-theme md:text-base">Limit</span>
            {loading
              ? <span className="mt-1 text-sm font-semibold md:text-xl">Loading...</span>
              : budgetNotSet
                ? <span className="mt-1 text-xs font-medium md:text-sm">
                    Budget not set.{" "}
                  </span>
                : budgetErrors.monthlyBudget
                  ? <span role="alert" className="mt-1 text-xs md:text-sm">{budgetErrors.monthlyBudget}</span>
                  : <span className="amount mt-1 text-base font-semibold md:text-2xl">{formatCurrency(monthlyBudget)}</span>}
          </div><canvas className="bg-bg-card w-0.5 md:w-1 h-8 md:h-20 rounded-xl"></canvas>
          <div className="budget-spent flex-1 flex flex-col items-center min-w-0">
            <span className="text-xs font-medium text-amber-600 md:text-base">Spent</span>
            {loading
              ? <span className="mt-1 text-sm font-semibold md:text-xl">Loading...</span>
              : budgetErrors.monthlyTotal
                ? <span role="alert" className="mt-1 text-xs md:text-sm">{budgetErrors.monthlyTotal}</span>
                : <span className="amount mt-1 text-base font-semibold md:text-2xl">{formatCurrency(monthlyTotal)}</span>}
          </div><canvas className="bg-bg-card w-0.5 md:w-1 h-8 md:h-20 rounded-xl"></canvas>
          <div className={`budget-left flex-1 flex flex-col items-center min-w-0 ${remaining !== null && remaining < 0 ? "text-red-600 dark:text-red-400" : "text-green-700 dark:text-green-400"}`}>
            <span className="text-xs font-medium md:text-base">Remaining</span>
            {loading
              ? <span className="mt-1 text-sm font-semibold md:text-xl">Loading...</span>
              : budgetErrors.monthlyBudget || budgetErrors.monthlyTotal
                ? <span className="mt-1 text-xs font-medium md:text-sm">Unavailable</span>
                : <span className="amount mt-1 text-base font-semibold md:text-2xl">{formatCurrency(remaining)}</span>}
          </div>
        </div>
        
        {!loading && budgetErrors.general && (
          <div role="alert" className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 md:text-sm">
            <span>{budgetErrors.general}</span>
            <button
              className="theme-hover text-trackex-theme"
              onClick={() => setReloadKey(prev => prev + 1)}
            >
              Try again
            </button>
          </div>
        )}
        {/* The progress is only rendered when both values are available.*/}
        {!loading && monthlyBudget !== null && monthlyTotal !== null && (
          <Progress
            value={progressValue}
            className="w-full gap-2 md:gap-3"
            indicatorClassName={progressIndicatorClassName}
          >
            <ProgressLabel className="text-xs pl-1 md:pl-3 font-medium md:text-base">Budget used</ProgressLabel>
            <ProgressValue className="text-xs pr-1 md:pr-3 md:text-base" />
          </Progress>
        )}
        {isOverBudget && (
          <div role="alert" className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400">
            <TriangleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Over budget by {formatCurrency(monthlyTotal - monthlyBudget)}</span>
          </div>
        )}
      </div>
    </section>
  );
}

export default MonthlyBudgetSection;
