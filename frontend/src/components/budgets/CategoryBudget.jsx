import { TriangleAlert } from "lucide-react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import { MAX_BUDGET } from "../../../../backend/src/constants/budget.js";
import { formatCurrency } from "../../utils/conversion";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "../ui/progress";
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
} from "../ui/alert-dialog";
import { Button } from "../ui/button";

function CategoryBudget({
  budget,
  spent,
  spendingUnavailable,
  isEditing,
  saving,
  saveError,
  deleting,
  deleteError,
  onEdit,
  onCancelEdit,
  onSave,
  onDelete,
}) {
  const isOverBudget = !spendingUnavailable && spent > budget.limit;
  const remaining = Math.max(0, budget.limit - spent);
  const progressValue = budget.limit > 0
    ? Math.min(100, Math.max(0, (spent / budget.limit) * 100))
    : spent > 0 ? 100 : 0;
  const progressIndicatorClassName = isOverBudget
    ? "bg-red-500"
    : progressValue < 50
      ? "bg-green-500"
      : progressValue < 80
        ? "bg-amber-500"
        : "bg-red-500";

  return (
    <article className="category-budget flex flex-col gap-2 rounded-xl border border-border bg-bg-card p-3 shadow-cards">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold tracking-tight md:text-lg">{budget.category}</h3>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label={`Edit ${budget.category} budget`}
            className="theme-hover flex h-9 w-9 items-center justify-center rounded-lg border-2 border-border-contrast"
            onClick={onEdit}
            disabled={isEditing || saving || deleting}
          >
            <FiEdit2 aria-hidden="true" size={16} />
          </button>
          <AlertDialog>
            <AlertDialogTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  aria-label={`Delete ${budget.category} budget`}
                  className="theme-hover hover:bg-inherit h-9 w-9 rounded-lg border-2 border-border-contrast p-0"
                  disabled={deleting || saving}
                >
                  <FiTrash2 aria-hidden="true" size={16} />
                </Button>
              }
            />
            <AlertDialogContent className="border border-border bg-bg-card text-text-primary shadow-cards">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-lg font-semibold text-text-primary">
                  Delete {budget.category} budget?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-sm leading-relaxed text-text-secondary">
                  This action cannot be undone. This will permanently delete your {budget.category.toLowerCase()} budget.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="border-border bg-bg-secondary">
                <AlertDialogCancel
                  className="border-border bg-bg-primary text-text-primary hover:bg-bg-card hover:text-text-primary"
                  disabled={deleting}
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  className="flex items-center gap-2 bg-red-600 text-white hover:bg-red-700 hover:text-white"
                  onClick={onDelete}
                  disabled={deleting}
                >
                  <FiTrash2 aria-hidden="true" size={16} />
                  {deleting ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      { !isEditing &&
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-bg-secondary p-3 md:p-4 md:py-5">
        <div className="flex justify-between items-center gap-2 md:gap-4">
          <div className="flex-1 flex flex-col items-center min-w-0">
            <span className="text-xs font-medium text-trackex-theme md:text-sm">Limit</span>
            <span className="amount mt-1 text-sm font-semibold md:text-lg">{formatCurrency(budget.limit)}</span>
          </div><canvas className="bg-bg-card w-0.5 md:w-1 h-6 md:h-15 rounded-lg"></canvas>
          <div className="flex-1 flex flex-col items-center min-w-0">
            <span className="text-xs font-medium text-amber-600 md:text-sm">Spent</span>
            {spendingUnavailable
              ? <span className="mt-1 text-xs font-medium md:text-sm">Unavailable</span>
              : <span className="amount mt-1 text-sm font-semibold md:text-lg">{formatCurrency(spent)}</span>}
          </div><canvas className="bg-bg-card w-0.5 md:w-1 h-6 md:h-15 rounded-lg"></canvas>
          <div className={`flex-1 flex flex-col items-center min-w-0 ${isOverBudget ? "text-red-600 dark:text-red-400" : "text-green-700 dark:text-green-400"}`}>
            <span className="text-xs font-medium md:text-sm">Remaining</span>
            {spendingUnavailable
              ? <span className="mt-1 text-xs font-medium md:text-sm">Unavailable</span>
              : <span className="amount mt-1 text-sm font-semibold md:text-lg">{formatCurrency(remaining)}</span>}
          </div>
        </div>

        {spendingUnavailable
          ? <span className="text-center text-xs text-text-secondary md:text-sm">Monthly spending is unavailable.</span>
          : <Progress
              value={progressValue}
              className="w-full gap-2"
              indicatorClassName={progressIndicatorClassName}
            >
              <ProgressLabel className="text-xs font-medium md:text-sm">Budget used</ProgressLabel>
              <ProgressValue className="text-xs md:text-sm" />
            </Progress>}

        {isOverBudget && (
          <div role="alert" className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400">
            <TriangleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Over budget by {formatCurrency(spent - budget.limit)}</span>
          </div>
        )}
      </div>
}
      {isEditing && (
        <form className="flex flex-col gap-2 rounded-xl border border-border bg-bg-secondary p-3" onSubmit={onSave}>
          <label htmlFor={`category-budget-${budget.category}`} className="text-sm font-medium">
            Budget limit
          </label>
          <input
            id={`category-budget-${budget.category}`}
            name="budget"
            type="number"
            min="0"
            max={MAX_BUDGET}
            step="0.01"
            defaultValue={budget.limit}
            className="w-full rounded-lg border border-border bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-trackex-theme md:text-base"
            disabled={saving}
            required
          />
          {saveError && <span role="alert" className="text-xs text-red-600 dark:text-red-400 md:text-sm">{saveError}</span>}
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-trackex-theme px-3 py-1.5 text-sm font-medium text-white hover:text-white md:text-base"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save budget"}
            </button>
            <button
              type="button"
              className="theme-hover rounded-lg border border-border px-3 py-1.5 text-sm md:text-base"
              onClick={onCancelEdit}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {deleteError && <span role="alert" className="text-xs text-red-600 dark:text-red-400 md:text-sm">{deleteError}</span>}
    </article>
  );
}

export default CategoryBudget;
