import { Link, useNavigate } from "react-router";
import Navbar from "../components/Navbar";
import './Home.css';
import axios from "axios";
import { useState } from "react";
import { useEffect } from "react";
import api from "../services/api";
import { formatCurrency, getCategoryPercentages } from "../utils/conversion";

function getDashboardErrorMessage(error) {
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

function budgetStatus(monthBudget, monthlyTotal){
  const status = monthBudget - monthlyTotal;
  if(status === 0) return <span className="amount text-sl text-yellow-500 hover:underline">₹ 0.00</span>;
  if(status < 0) return (
    <div className=" flex  flex-col md:flex-row gap-1 md:gap-3 justify-center md:justify-start md:items-center ">
    <span className="amount text-2xl text-red-600">
      {formatCurrency(Math.abs(status))}
    </span>
    <span className="text-md leading-tight  text-text-secondary">over the budget</span>
    </div>
  )
  return <span className="amount text-xl text-green-500 hover:underline ">{formatCurrency(status)}</span>;
}

function Home() {

  const [monthlyTotal, setMonthlyTotal] = useState(null);
  const [monthlyBudget, setMonthlyBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardErrors] = useState({});
  const [categoryTotals, setCategoryTotals] = useState(null);
  const [topCategory, setTopCategory] = useState(null);
  const [categoryLoading, setCategoryLoading] = useState(true);

  const navigate = useNavigate();

  //NOTE complete success and failed req hanlding and loadin&err state for all the other dashboard data.
  useEffect(() => {
    let cancelled = false;

  async function loadDashboard() {
    try {
      const [monthTotal, monthBudget, monthlyCategoryTotals] = await Promise.allSettled([
        api.get("/expenses/monthlyTotal"),
        api.get("/budgets/"),
        api.get("/expenses/monthlyByCategory")
      ]);
      
      if (!cancelled) {

        if(monthTotal.status === "fulfilled"){          
          setMonthlyTotal(monthTotal.value.data.data.totalExpenses);
        }else{
          setDashboardErrors(prev => ({...prev, monthlyTotal: getDashboardErrorMessage(monthTotal.reason)}));
        }

        if(monthBudget.status === "fulfilled"){
          setMonthlyBudget(monthBudget.value.data.data.budget.limit)
        }else{
          setDashboardErrors(prev => ({...prev, monthlyBudget: getDashboardErrorMessage(monthBudget.reason)}));
        }

        if(monthlyCategoryTotals.status === "fulfilled"){
          const categoryTotals = monthlyCategoryTotals.value.data?.data?.categoryTotals;
          if (!Array.isArray(categoryTotals) || categoryTotals.some(item =>
            !item || typeof item.category !== "string" || typeof item.totalSpent !== "number" || !Number.isFinite(item.totalSpent)
          )) {
            console.error("Unexpected monthly category totals response:", monthlyCategoryTotals.value.data);
            setDashboardErrors(prev => ({...prev, category: "Category spending data is unavailable."}));
          } else {
            const highestCategory = categoryTotals.reduce((highest, current) =>
              current.totalSpent > highest.totalSpent ? current : highest, categoryTotals[0] ?? null
            );
            setTopCategory(highestCategory);
            setCategoryTotals(categoryTotals);
          }
        }else{
          setDashboardErrors(prev => ({...prev, category: getDashboardErrorMessage(monthlyCategoryTotals.reason)}));
        }
      }
    } catch (error) {
      if (!cancelled){
        console.error("Unexpected dashboard loading error:", error);
        setDashboardErrors(prev => ({...prev, general: "Unable to load the dashboard. Please try again."}));
      } 
    } finally {
      if (!cancelled) {
        setLoading(false);
        setCategoryLoading(false);
      }
    }
  }

  loadDashboard();

  return () => {
    // avoids state updatation to an unmounted component.
    // Can happen when a user navigates away from the page before the async reponse is recieved.
    cancelled = true; 
  };
  }, []);

  return (
    <div className=" flex flex-col gap-2 bg-bg-primary min-h-dvh  text-text-primary md:flex-row  ">
      <div className="contents md:block md:w-1/6 md:min-w-57 md:shrink-0">
        <Navbar />
      </div>
      <main className=" home-main p-1 flex-1 md:flex-1 md:min-w-0 gap-1.5  md:gap-2 ">

        <div className="monthly-expense p-3 md:p-4 shadow-cards border-cards bg-bg-card flex flex-col justify-center gap-1 rounded-md "> 
          <h1 className=" text-dashboard md:text-dashboard-md ">Total spent this month</h1>
          <div className="flex flex-col p-3 md:p-4 gap-1 rounded-md border border-border bg-bg-secondary ">
            <div className="amount text-2xl " aria-live="polite">
              {loading
                ? "Loading..."
                : dashboardError?.monthlyTotal
                  ? <span role="alert">{dashboardError.monthlyTotal}</span>
                  : formatCurrency(monthlyTotal)}
            </div> 
            <div className="vs-lastMonth text-base text-amber-600 "> +12% from last month</div>
          </div>
        </div>
        
        <div className="budget-left shadow-cards border-cards p-3 px-4 md:p-4 flex flex-col justify-center gap-1 rounded-md ">
          <h1 className=" text-dashboard md:text-dashboard-md">Budget left</h1>
          <div className="flex flex-col md:justify-center md:items-start  p-3 md:p-4 gap-1 h-full rounded-md bg-bg-secondary ">
            <div className="amount" onClick={() => navigate("/budgets")}>
            {
            loading 
              ? "loading..."
              : dashboardError?.monthlyBudget
                ? (dashboardError.monthlyBudget === "Couldn't fetch the requested information." )
                    ? <span>
                        Budget not set.{" "}<button className=" theme-hover text-trackex-theme" onClick={() => navigate("/budgets")}>Add budget</button>
                      </span>
                    : dashboardError.monthlyBudget 
                : monthlyBudget && 
                  <div className="text-left hover:cursor-pointer" >
                    {budgetStatus(monthlyBudget, monthlyTotal)}
                  </div>
            }
            </div>
          </div>
        </div>
        
        <div className="top-category shadow-cards border-cards p-3 px-4 md:p-4 flex flex-col justify-center gap-1 rounded-md ">
          <h1 className=" text-dashboard md:text-dashboard-md ">Top category</h1>
          <div className="flex flex-col p-3 md:p-4 gap-1 rounded-md  bg-bg-secondary ">
            <div className="flex flex-col gap-1" aria-live="polite">
              {categoryLoading
                ? "Loading..."
                : dashboardError?.category
                  ? <span role="alert">{dashboardError.category}</span>
                  : topCategory
                    ? <>
                        <span className="font-medium">{topCategory.category}</span>
                        <span className="amount text-xl font-semibold">{formatCurrency(topCategory.totalSpent)}</span>
                      </>
                    : <span className="text-sm text-text-secondary">No category spending this month.</span>}
            </div>
          </div>
        </div>
      <div className="category-spending shadow-cards border-cards bg-bg-card p-3 md:p-4 flex flex-col justify-center gap-1 rounded-md ">
          <h1 className=" text-dashboard md:text-dashboard-md">Spending by category</h1>
          <div className="flex flex-col md:p-4 gap-2 rounded-md ">
            {categoryLoading
                ? "Loading..."
                : dashboardError?.category
                  ? <span role="alert">{dashboardError.category}</span>
                  : categoryTotals.length > 0
                    ? <>
                        <div className="progress-bar py-2">
                          <div className=" w-full h-5 bg-amber-300 rounded-xl">
                            
                          </div>
                        </div>
                        <div className="category-percentage px-2 flex flex-wrap gap-x-3 ">
                          {
                            getCategoryPercentages(categoryTotals).map( el => (
                              <div key={el.category} className="category-percentage-item flex gap-2 items-center justify-center p-1  ">
                                <span className={`w-3 h-3 rounded-full ${el.color}`}></span>
                                <span>{el.category}</span>
                                <span>{el.percentage}%</span>
                              </div>
                            ))
                          }
                        </div>
                      </>
                    : <span className="text-sm text-text-secondary">No category spending this month.</span>}
          </div>
        </div>
        <div className="recent-expenses shadow-cards border-cards bg-bg-card p-3 md:p-4 flex flex-col justify-center gap-1 rounded-md ">
          <h1 className=" text-dashboard md:text-dashboard-md">Recent transactions</h1>
          <div className="flex flex-col p-3 md:p-4 gap-1 rounded-md border border-border bg-bg-secondary ">
            <div className="amount t1">Whole foods -$54.20</div>
            <div className="amount t2">Uber -$25.00</div>
            <div className="amount t3">Starbucks -$10.50</div>
            <div className="amount t1">Whole foods -$54.20</div>
            <div className="amount t2">Uber -$25.00</div>
            <div className="amount t3">Starbucks -$10.50</div>
            <Link to='/expenses' >Expenses</Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Home;
