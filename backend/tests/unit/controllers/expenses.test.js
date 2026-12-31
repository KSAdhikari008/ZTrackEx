import { describe, test, vi, expect, afterEach } from "vitest";
import { addExpense, getAllExpenses, getMonthlyCategoryTotals, getMonthlyTotal } from "../../../src/controllers/expenses.controller.js";
import { Expense } from "../../../src/models/expense.model.js";
import { addExpenseValidator, getAllExpensesQueryValidator } from "../../../src/middleware/validators/expense.validator.js";
import mongoose from "mongoose";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("getAllExpenses", () => {
  test("returns paginated expenses without a date filter", async () => {
    const req = {
      user: { id: "user123" },
      query: {
        page: 2,
        limit: 5,
      },
    };

    // run validator so that matchData revieves the req data.
    for (const validator of getAllExpensesQueryValidator) {
      await validator.run(req);
    }

    const filter = { user: req.user.id };
    const skipTest = (req.query.page - 1) * req.query.limit;

    const expenses = [
      {
        title: "Test Expense",
        amount: 1000,
        category: "Food",
        date: "2024-06-01",
        toObject() {
          // mocks the mongo coc toObject when converting expenses to rupees
          return {
            title: this.title,
            amount: this.amount,
            category: this.category,
            date: this.date,
          };
        },
      },
      {
        title: "Test Expense 2",
        amount: 2000,
        category: "Transport",
        date: "2024-06-02",
        toObject() {
          return {
            title: this.title,
            amount: this.amount,
            category: this.category,
            date: this.date,
          };
        },
      },
    ];

    const query = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      select: vi.fn().mockResolvedValue(expenses),
    };
    const find = vi.spyOn(Expense, "find").mockReturnValue(query);
    const countDocuments = vi.spyOn(Expense, "countDocuments").mockResolvedValue(20);
    const totalExpenses = 20;
    
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const next = vi.fn();

    await getAllExpenses(req, res, next);

    expect(find).toHaveBeenCalledWith(filter);
    expect(query.sort).toHaveBeenCalledWith({ date: -1, _id: -1 });
    expect(query.skip).toHaveBeenCalledWith(skipTest);
    expect(query.limit).toHaveBeenCalledWith(req.query.limit);
    expect(query.select).toHaveBeenCalledWith("title amount category date");
    expect(countDocuments).toHaveBeenCalledWith(filter);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Expenses retrieved successfully",
      data: {
        totalExpenses,
        expenses: [
          {
            title: "Test Expense",
            amount: 10,
            category: "Food",
            date: "2024-06-01",
          },
          {
            title: "Test Expense 2",
            amount: 20,
            category: "Transport",
            date: "2024-06-02",
          },
        ],
      },
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("returns paginated expenses filtered by date", async () => {
    
    const req = {
        user: { id: "user123"},
        query: {
            page: 1, 
            limit: 5,
            date: "2026-10-14"
        }
    };
    const skip = (req.query.page - 1)*req.query.limit;

    for(const validator of getAllExpensesQueryValidator){
        await validator.run(req)
    }

    const start = new Date(req.query.date);
    const end = new Date(req.query.date);
    end.setUTCDate(end.getUTCDate() + 1);

    const filter = {
        user: req.user.id,
        date: {
            $gte: start,
            $lt: end
        }
    }

    const expenses = [
      {
        title: "Test Expense",
        amount: 1000,
        category: "Food",
        date: "2026-10-14",
        toObject() {
          // mocks the mongo coc toObject when converting expenses to rupees
          return {
            title: this.title,
            amount: this.amount,
            category: this.category,
            date: this.date,
          };
        },
      },
      {
        title: "Test Expense 2",
        amount: 2000,
        category: "Transport",
        date: "2026-10-14",
        toObject() {
          return {
            title: this.title,
            amount: this.amount,
            category: this.category,
            date: this.date,
          };
        },
      },
    ];

    const query = {
        sort: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        select: vi.fn().mockResolvedValue(expenses),
    }

    const find = vi.spyOn(Expense, 'find').mockReturnValue(query)
    const countDocuments = vi.spyOn(Expense, 'countDocuments').mockResolvedValue(20)
    const totalExpenses = 20; 

    const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn()
    }
    const next = vi.fn();

    await getAllExpenses(req, res, next);

    expect(find).toHaveBeenCalledWith(filter);
    expect(query.sort).toHaveBeenCalledWith({date: -1, _id: -1})
    expect(query.skip).toHaveBeenCalledWith(skip)
    expect(query.limit).toHaveBeenCalledWith(req.query.limit)
    expect(query.select).toHaveBeenCalledWith('title amount category date')
    expect(countDocuments).toHaveBeenCalledWith(filter)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
        message: "Expenses retrieved successfully",
        data: {
            totalExpenses,
            expenses: [
                {
                    title: "Test Expense",
                    amount: 10,
                    category: "Food",
                    date: "2026-10-14"
                },
                {
                    title: "Test Expense 2",
                    amount: 20,
                    category: "Transport",
                    date: "2026-10-14"
                }
            ]
        }
    })
    expect(next).not.toHaveBeenCalled();
  });

  test("uses default pagination when filtering expenses only by date", async () => {
    const req = {
      user: { id: "user123" },
      query: {
        date: "2026-10-14",
      }
    };

    for(const validator of getAllExpensesQueryValidator){
      await validator.run(req);
    }

    const start = new Date("2026-10-14");
    const end = new Date("2026-10-15");
    const filter = {
      user: req.user.id,
      date: {
        $gte: start,
        $lt: end
      }
    };
    const expenses = [
      {
        title: "Test Expense",
        amount: 1000,
        category: "Food",
        date: start,
        toObject() {
          return {
            title: this.title,
            amount: this.amount,
            category: this.category,
            date: this.date
          };
        }
      }
    ];
    const query = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      select: vi.fn().mockResolvedValue(expenses)
    };
    const find = vi.spyOn(Expense, "find").mockReturnValue(query);
    const countDocuments = vi.spyOn(Expense, "countDocuments").mockResolvedValue(1);
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn()
    };
    const next = vi.fn();

    await getAllExpenses(req, res, next);

    expect(find).toHaveBeenCalledWith(filter);
    expect(query.sort).toHaveBeenCalledWith({ date: -1, _id: -1 });
    expect(query.skip).toHaveBeenCalledWith(0);
    expect(query.limit).toHaveBeenCalledWith(10);
    expect(query.select).toHaveBeenCalledWith("title amount category date");
    expect(countDocuments).toHaveBeenCalledWith(filter);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Expenses retrieved successfully",
      data: {
        totalExpenses: 1,
        expenses: [
          {
            title: "Test Expense",
            amount: 10,
            category: "Food",
            date: start
          }
        ]
      }
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("returns an empty array when no expenses match the filter", async () => {
    const req = {
      user: { id: "user123" },
      query: {
        page: 1,
        limit: 10,
      },
    };

    for (const validator of getAllExpensesQueryValidator) {
      await validator.run(req);
    }

    const filter = { user: req.user.id };
    const query = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      select: vi.fn().mockResolvedValue([]),
    };
    const find = vi.spyOn(Expense, "find").mockReturnValue(query);
    const countDocuments = vi.spyOn(Expense, "countDocuments").mockResolvedValue(0);
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const next = vi.fn();

    await getAllExpenses(req, res, next);

    expect(find).toHaveBeenCalledWith(filter);
    expect(countDocuments).toHaveBeenCalledWith(filter);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Expenses retrieved successfully",
      data: {
        totalExpenses: 0,
        expenses: [],
      },
    });
    expect(next).not.toHaveBeenCalled();
  });
  
  test("should pass count query errors to the error handler", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const req = {
      user: { id: "user123" },
    };

    const error = new Error("Count query failed");
    const query = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      select: vi.fn().mockResolvedValue([]),
    };
    vi.spyOn(Expense, "find").mockReturnValue(query);
    const countDocuments = vi.spyOn(Expense, "countDocuments").mockRejectedValue(error);
    
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const next = vi.fn();

    await getAllExpenses(req, res, next);

    expect(countDocuments).toHaveBeenCalledWith({ user: req.user.id });
    expect(next).toHaveBeenCalledWith(error);
    expect(consoleError).toHaveBeenCalledWith("Get all expenses error:", error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});

describe("getMonthlyExpenses", () => {

  test("one",()=>{
    console.log("one");
  })
});

describe("getMonthlyTotal", () => {
  test("sums only positive monthly expenses for the authenticated user", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-21T17:00:00.000Z"));

    const userId = "507f1f77bcf86cd799439011";
    const aggregate = vi.spyOn(Expense, "aggregate").mockResolvedValue([{ total: 12345 }]);
    const req = { user: { id: userId } };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const next = vi.fn();

    await getMonthlyTotal(req, res, next);

    expect(aggregate).toHaveBeenCalledWith([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          date: {
            $gte: new Date("2026-12-01T00:00:00.000Z"),
            $lt: new Date("2027-01-01T00:00:00.000Z"),
          },
          amount: { $gt: 0 },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Monthly total expenses retrieved successfully",
      data: { totalExpenses: 123.45 },
    });
    expect(next).not.toHaveBeenCalled();
  });
});

describe("getMonthlyCategoryTotals", () => {
  test("returns monthly totals grouped by category for the authenticated user", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-21T17:00:00.000Z"));

    const userId = "507f1f77bcf86cd799439011";
    const aggregate = vi.spyOn(Expense, "aggregate").mockResolvedValue([
      { _id: "Food", total: 12345 },
      { _id: "Travel", total: 5000 },
    ]);
    const req = { user: { id: userId } };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const next = vi.fn();

    await getMonthlyCategoryTotals(req, res, next);

    expect(aggregate).toHaveBeenCalledWith([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          date: {
            $gte: new Date("2026-12-01T00:00:00.000Z"),
            $lt: new Date("2027-01-01T00:00:00.000Z"),
          },
          amount: { $gt: 0 },
        },
      },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Monthly expenses by category retrieved successfully",
      data: {
        categoryTotals: [
          { category: "Food", totalSpent: 123.45 },
          { category: "Travel", totalSpent: 50 },
        ],
      },
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("returns an empty list when there are no monthly expenses", async () => {
    vi.spyOn(Expense, "aggregate").mockResolvedValue([]);

    const req = { user: { id: "507f1f77bcf86cd799439011" } };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    await getMonthlyCategoryTotals(req, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Monthly expenses by category retrieved successfully",
      data: { categoryTotals: [] },
    });
  });
});

describe("addExpense", ()=>{
 
  async function bodyValidator(body){
    const req = {body};

    for(const validator of addExpenseValidator){
      await validator.run(req)
    }

    return req;
  }
 
  test("return 201 when only title and amount provided ",async ()=>{

    const req = await bodyValidator({
      title: "exp1",
      amount: 125.253,
    });
    req.user = {id: "user123"};

    const expense = {
      title: req.body.title,
      amount: Math.round(req.body.amount * 100), // keep Math.round for floating-point safety
      user: req.user.id,
      date: undefined,
      category: undefined,
    };

    const createdExpense = {
      ...expense,
      date: new Date("2026-10-20T00:00:00.000Z"),
      category: "Others",
    };

    const create = vi.spyOn(Expense, 'create').mockResolvedValue(createdExpense);

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn()
    };

    const next = vi.fn();

    await addExpense(req,res,next);

    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(expense);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Expense added successfully',
      data: {
        expense: {
          title: createdExpense.title,
          amount: createdExpense.amount / 100,
          date: createdExpense.date,
          category: createdExpense.category,
        }
      }
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("return 201 and use user-sent date and category when all values are provided",async ()=>{

    const req = await bodyValidator({
      title: "exp1",
      amount: 125.253,
      date: "2026-10-20",
      category: "Food"
    });
    req.user = {id: "user123"};

    const expenseCall = {
      title: req.body.title,
      amount: 12525,
      user: req.user.id,
      date: new Date("2026-10-20T00:00:00.000Z"),
      category: req.body.category,
    };

    const createdExpense = {...expenseCall};

    const create = vi.spyOn(Expense, 'create').mockResolvedValue(createdExpense);

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn()
    };

    const next = vi.fn();

    await addExpense(req,res,next);

    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(expenseCall);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Expense added successfully',
      data: {
        expense: {
          title: createdExpense.title,
          amount: createdExpense.amount / 100,
          date: createdExpense.date,
          category: createdExpense.category,
        }
      }
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("call next() if Expense.create() rejects", async ()=>{
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const req = await bodyValidator({
      title: "exp1",
      amount: 125.253,
    });
    req.user = {id: "user123"};

    const expense = {
      title: req.body.title,
      amount: Math.round(req.body.amount * 100), // keep Math.round for floating-point safety
      user: req.user.id,
      date: undefined,
      category: undefined,
    };

    const error = new Error("Database error");
    const create = vi.spyOn(Expense, 'create').mockRejectedValue(error);

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn()
    };
    const next = vi.fn();

    await addExpense(req, res, next)

    expect(create).toHaveBeenCalledWith(expense)
    expect(res.status).not.toHaveBeenCalled()
    expect(res.json).not.toHaveBeenCalled()
    expect(next).toHaveBeenCalledWith(error)
    expect(consoleError).toHaveBeenCalledWith("Add expense error:", error)
  })
});