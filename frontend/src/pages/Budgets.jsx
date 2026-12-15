import Navbar from "../components/Navbar";
import MonthlyBudgetSection from "../components/budgets/MonthlyBudgetSection";
import CategoryBudgetsSection from "../components/budgets/CategoryBudgetsSection";

function Budgets() {
  return (
    <div className=" flex flex-col gap-2 bg-bg-primary min-h-dvh p-2 text-text-primary md:flex-row  ">
      <Navbar/>
      <main className=" flex-1 md:flex-5 flex flex-col gap-2.5 bg-bg-primary">
        <MonthlyBudgetSection />
        <CategoryBudgetsSection />
      </main>
    </div>
  );
}

export default Budgets;
