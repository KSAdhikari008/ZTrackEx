import axios from "axios";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "../components/ui/progress"
import api from "../services/api";
import { formatCurrency } from "../utils/conversion";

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
} from "../components/ui/alert-dialog"
import { Button } from "../components/ui/button"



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

function Budgets() {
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
    const budget = Number(new FormData(event.currentTarget).get("budget"));

    if (!Number.isFinite(budget) || budget < 0) {
      setSaveError("Enter a valid budget greater than or equal to 0.");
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
      // setDeletePopup(false);
    }
  }
 

  const remaining = monthlyBudget !== null && monthlyTotal !== null
    ? monthlyBudget - monthlyTotal
    : null;

  const progressValue = monthlyBudget !== null && monthlyTotal !== null
      ? monthlyBudget > 0
        ? Math.min(100, Math.max(0, (monthlyTotal / monthlyBudget) * 100))
        : monthlyTotal > 0 ? 100 : 0
      : 0;

    // is true if budget not set/found (404).
    const budgetNotSet = budgetErrors.monthlyBudget === "Couldn't fetch the requested information.";

  return (
    <div className=" flex flex-col gap-2 bg-bg-primary min-h-dvh p-2 text-text-primary md:flex-row  ">
      <Navbar/>
      <main className=" flex-1 md:flex-5 flex flex-col gap-2.5">
        <div className="monthly-budget bg-bg-secondary p-8  rounded-md">
          <div className="flex justify-between">
            <h1 className="text-dashboard md:text-dashboard-md">Monthly budget</h1>
            {!loading && budgetNotSet
                    ? <span className="text-base">
                        <button
                          className="theme-hover text-trackex-theme"
                          onClick={() => setShowBudgetForm({visible: true, operation: "add"})}
                        >
                          Add budget
                        </button>
                      </span>
                    : monthlyBudget !== null &&
                       <div className="flex gap-3">                        
                          <button className=" theme-hover " onClick={() => setShowBudgetForm({visible: true, operation: "edit"})}>Edit</button>
                          <AlertDialog>
                            <AlertDialogTrigger
                              render={<Button variant="default" className={" theme-hover "}>Delete</Button>}
                            />
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete your
                                  account and remove your data from our servers.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction   onClick={deleteMonthlyBudget}>{deletingBudget ? "deleting..." : " Delete "}</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
              }
          </div>
          {deleteError && <div role="alert" className="text-sm text-red-400 flex justify-end "><span>Failed to delete budget</span></div>}
          {showBudgetForm.visible && (
              <form className="flex flex-col gap-2 p-2" onSubmit={(e)=>{handleSetBudget(e, showBudgetForm.operation)}}>
                <input
                  id="monthly-budget"
                  name="budget"
                  type="number"
                  min="0"
                  step="0.01"
                  aria-label="Monthly budget"
                  autoFocus
                  defaultValue={showBudgetForm.operation === "edit" ? monthlyBudget : undefined}
                  className="rounded-md border border-text-primary p-2 text-text-primary"
                  disabled={savingBudget}
                  required
                />
                {saveError && <span role="alert" className="text-sm text-red-400">{saveError}</span>}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="theme-hover rounded-md bg-trackex-theme px-3 py-2"
                    disabled={savingBudget}
                  >
                    {savingBudget ? "Saving..." : "Save budget"}
                  </button>
                  <button
                    type="button"
                    className="theme-hover rounded-md px-3 py-2"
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
          <div className=" p-5 flex flex-col justify-center gap-1 ">
            <div className=" flex justify-between text-2xl py-5 ">
              <div className="budget-limit flex flex-col">
                <span className="text-xs text-trackex-theme ">Limit</span>
                {loading
                  ? <span>Loading...</span>
                  : budgetNotSet
                    ? <span className="text-base">
                        Budget not set.{" "}
                        {/* <button
                          className="theme-hover text-trackex-theme"
                          onClick={() => setShowBudgetForm(true)}
                        >
                          Add budget
                        </button> */}
                      </span>
                    : budgetErrors.monthlyBudget
                      ? <span role="alert" className="text-base">{budgetErrors.monthlyBudget}</span>
                      : <span>{formatCurrency(monthlyBudget)}</span>}
              </div>
              <div className="budget-spent flex flex-col ">
                <span className="text-xs text-amber-600 ">Spent</span>
                {loading
                  ? <span>Loading...</span>
                  : budgetErrors.monthlyTotal
                    ? <span role="alert" className="text-base">{budgetErrors.monthlyTotal}</span>
                    : <span>{formatCurrency(monthlyTotal)}</span>}
              </div>
              <div className={`budget-left flex flex-col ${remaining !== null && remaining < 0 ? "text-red-400" : "text-green-300"}`}>
                <span className="text-xs">Remaining</span>
                {loading
                  ? <span>Loading...</span>
                  : budgetErrors.monthlyBudget || budgetErrors.monthlyTotal
                    ? <span className="text-base">Unavailable</span>
                    : <span>{formatCurrency(remaining)}</span>}
              </div>
            </div>
            
            {!loading && budgetErrors.general && (
              <div role="alert" className="flex items-center gap-2 text-sm text-red-400">
                <span>{budgetErrors.general}</span>
                <button
                  className="theme-hover text-trackex-theme"
                  onClick={() => setReloadKey(prev => prev + 1)}
                >
                  Try again
                </button>
              </div>
            )}
            {/* The progress is only rendered when both values are available.
 */}
            {!loading && monthlyBudget !== null && monthlyTotal !== null && (
              <Progress value={progressValue} className=" w-full">
                <ProgressLabel>Budget used</ProgressLabel>
                <ProgressValue />
              </Progress>
            )}
          </div>
        </div>

        <div className="category-budgets w-full bg-bg-secondary p-10 ">
        </div>
      </main>
    </div>
  );
}

export default Budgets;
