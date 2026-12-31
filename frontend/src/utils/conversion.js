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
  
  categoryTotals.sort((a,b) => b.totalSpent - a.totalSpent);
  const totalSpend = categoryTotals.reduce((acc, curr) =>  acc + curr.totalSpent,0);
  const colorArray = [ 
    {category: "Food", color: "bg-green-500"},
    {category: "Rent", color: "bg-blue-500"},
    {category: "Travel", color: "bg-yellow-500"},
    {category: "Shopping", color: "bg-pink-500"},
    {category: "Utilities", color: "bg-red-500"},
    {category: "Entertainment", color: "bg-amber-300"},
    {category: "Health", color: "bg-purple-500"},
    {category: "Others", color: "bg-gray-500"}
  ];
  
  return  categoryTotals.map((el) => (
    {category: el.category, percentage: Math.round(((el.totalSpent/totalSpend)*100)*100)/100, color: colorArray.find(c => c.category === el.category)?.color || "bg-gray-500"}
  ))

}
