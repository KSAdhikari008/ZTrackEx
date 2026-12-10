import Navbar from "../components/Navbar";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "../components/ui/progress"
// import { useNavigate } from "react-router";
// import './Home.css';
// import axios from "axios";
// import { useState } from "react";
// import { useEffect } from "react";
// import api from "../services/api";

// function getDashboardErrorMessage(error) {
//   if (!axios.isAxiosError(error)) {
//     return "An unexpected error occurred. Please try again.";
//   }

//   if (!error.response) {
//     return error.request
//       ? "Unable to connect to the server. Check your connection and try again."
//       : "The request could not be sent. Please try again.";
//   }

//   const { status } = error.response;

//   if (status === 401) return "Your session has expired. Please sign in again.";
//   if (status === 403) return "You don't have permission to view this information.";
//   if (status === 404) return "Couldn't fetch the requested information.";
//   if (status === 408 || status === 504) return "The request timed out. Please try again.";
//   if (status === 429) return "Too many requests. Please wait a moment and try again.";
//   if (status >= 500) return "The server encountered a problem. Please try again later.";

//   return "The request failed. Please try again.";
// }

// function budgetStatus(monthBudget, monthlyTotal){
//   const status = monthBudget - monthlyTotal;
//   if(status === 0) return <span className=" text-yellow-500 hover:underline">₹ 0.00</span>;
//   if(status < 0) return <span className=" text-red-700 hover:underline ">- ₹{Math.abs(status).toFixed(2)}</span>;
//   return <span className=" text-green-500 hover:underline ">₹{status.toFixed(2)}</span>;
// }

function Budgets() {
 
  // const [monthlyTotal, setMonthlyTotal] = useState(null);
  // const [monthlyBudget, setMonthlyBudget] = useState(null);
  // const [loading, setLoading] = useState(true);
  // const [dashboardError, setDashboardErrors] = useState({});

  // const navigate = useNavigate();

  // useEffect(() => {
  //   let cancelled = false;

  //   async function loadDashboard() {
  //   try {
  //     const [monthTotal, monthBudget] = await Promise.allSettled([
  //       api.get("/expenses/monthlyTotal"),
  //       api.get("/budgets/")
  //     ]);
      
  //     if (!cancelled) {

  //       if(monthTotal.status === "fulfilled"){          
  //         setMonthlyTotal(monthTotal.value.data.data.totalExpenses);
  //       }else{
  //         setDashboardErrors(prev => ({...prev, monthlyTotal: getDashboardErrorMessage(monthTotal.reason)}));
  //       }

  //       if(monthBudget.status === "fulfilled"){
  //         setMonthlyBudget(monthBudget.value.data.data.budget.limit)
  //       }else{
  //         setDashboardErrors(prev => ({...prev, monthlyBudget: getDashboardErrorMessage(monthBudget.reason)}));
  //       }
  //     }
  //   } catch (error) {
  //     if (!cancelled){
  //       console.error("Unexpected dashboard loading error:", error);
  //       setDashboardErrors(prev => ({...prev, general: "Unable to load the dashboard. Please try again."}));
  //     } 
  //   } finally {
  //     if (!cancelled) setLoading(false);
  //   }
  // }

  // loadDashboard();

  // return () => {
  //   // avoids state updatation to an unmounted component.
  //   // Can happen when a user navigates away from the page before the async reponse is recieved.
  //   cancelled = true; 
  // };
  // }, []);
 
  return (
    <div className=" flex flex-col gap-2 bg-bg-primary min-h-dvh p-2 text-text-primary md:flex-row  ">
      <Navbar/>
      <main className=" flex-1 md:flex-5 flex flex-col gap-2.5">
        
        {/* {
            loading 
              ? "loading..."
              : dashboardError?.monthlyBudget
                ? (dashboardError.monthlyBudget === "Couldn't fetch the requested information." )
                    ? <span>
                        Budget not set.{" "}<button className=" theme-hover text-trackex-theme" onClick={() => navigate("/budgets")}>Add budget</button>
                      </span>
                    : dashboardError.monthlyBudget 
                : monthlyBudget && 
                  <button className=" hover:cursor-pointer" onClick={() => navigate("/budgets")}>
                    {budgetStatus(monthlyBudget, monthlyTotal)}
                  </button>
            } */}

        <div className="monthly-budget bg-bg-secondary p-5  rounded-md">
          <h1 className="text-dashboard md:text-dashboard-md">Monthly budget</h1>
          <div className=" p-5 flex flex-col justify-center gap-1 ">
            <div className=" flex justify-between text-2xl py-5 ">
              <div className="budget-limit flex flex-col">
                <span className="text-xs text-trackex-theme ">Limit</span>
                <span>$2000</span>
              </div>
              <div className="budget-spent flex flex-col ">
                <span className="text-xs text-amber-600 ">Spent</span>
                <span>$1534</span>
              </div>
              <div className="budget-left flex flex-col text-green-300  ">
                <span className="text-xs">Remaining</span>
                <span>$466</span>
              </div>
            </div>
            <Progress value={56} className=" w-full">
              <ProgressLabel>Upload progress</ProgressLabel>
              <ProgressValue />
            </Progress>
          </div>
        </div>
     
        <div className="category-budgets w-full bg-bg-secondary p-10 ">
        </div>
      </main>
    </div>
  );
}

export default Budgets;