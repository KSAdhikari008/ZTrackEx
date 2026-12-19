import Navbar from "../components/Navbar";
import MonthlyBudgetSection from "../components/budgets/MonthlyBudgetSection";
import CategoryBudgetsSection from "../components/budgets/CategoryBudgetsSection";
import { Wallet } from "lucide-react";

function Budgets() {
  return (
    <div className=" flex flex-col md:flex-row md:gap-2 bg-bg-primary min-h-dvh p-2 text-text-primary   ">
      <Navbar/>
      <main className=" flex-1 md:flex-5 p-3 md:p-2 flex flex-col gap-2.5  bg-bg-primary ">
        <h1 className="flex  py-0.5 px-3 md:py-1 md:px-1.5 items-center gap-2 text-xl font-semibold tracking-tight md:gap-3 md:text-2xl">
          <Wallet aria-hidden="true" className="h-5 w-5  shrink-0 text-trackex-theme md:h-6 md:w-6" />
          Budgets
          <span className="whitespace-nowrap bg-bg-card px-2.5 py-1.5 rounded-md text-sm font-medium text-text-secondary md:text-base">
            {new Date().toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </span>
        </h1>
        <MonthlyBudgetSection />
        <h2 className=" py-1.5 px-2 text-lg md:text-xl font-semibold tracking-tight ">Category Budgets</h2>
        <CategoryBudgetsSection />
      </main>
    </div>
  );
}

export default Budgets;
