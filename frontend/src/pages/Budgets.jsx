import Navbar from "../components/Navbar";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "../components/ui/progress"

function Budgets() {
 
 
  return (
    <div className=" flex flex-col gap-2 bg-bg-primary min-h-dvh p-2 text-text-primary md:flex-row  ">
      <Navbar/>
      <main className=" flex-1 md:flex-5 flex flex-col gap-2.5">
        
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