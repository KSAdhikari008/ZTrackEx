export const formatCurrency = (amount) => {

    if (typeof amount !== "number" || !Number.isFinite(amount)) {
      return "-/-";
    }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

export const getCategoryPercentages = (categoryTotals)=>{
  
  const totalSpend = categoryTotals.reduce((acc, curr) =>  acc + curr.totalSpent,0);

  return categoryTotals.map(el => (
    {category: el.category, percentage: Math.round((el.totalSpent/totalSpend)*100)}
  ))

}
