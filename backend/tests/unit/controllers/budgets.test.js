import { afterEach, describe, expect, test, vi } from "vitest";
import { validationResult } from "express-validator";
import { getCategoryBudget, setMonthlyBudget } from "../../../src/controllers/budgets.controller.js";
import { Budget } from "../../../src/models/budget.model.js";
import { BudgetValidator } from "../../../src/middleware/validators/budget.validator.js";
import { MAX_BUDGET } from "../../../src/constants/budget.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("maximum budget limit", () => {
  test("accepts a budget at the maximum and rejects a larger budget", async () => {
    const atMaximumReq = { body: { budget: String(MAX_BUDGET) } };
    const overMaximumReq = { body: { budget: String(MAX_BUDGET + 0.01) } };

    for (const validator of BudgetValidator) {
      await validator.run(atMaximumReq);
      await validator.run(overMaximumReq);
    }

    expect(validationResult(atMaximumReq).isEmpty()).toBe(true);
    expect(validationResult(overMaximumReq).isEmpty()).toBe(false);
  });

  test("rejects values above the maximum at the model layer", async () => {
    const budget = new Budget({
      limit: MAX_BUDGET + 0.01,
      category: "Food",
      user: "507f1f77bcf86cd799439011",
    });

    await expect(budget.validate()).rejects.toMatchObject({
      errors: { limit: expect.anything() },
    });
  });
});

describe("setMonthlyBudget", () => {
  test("returns 409 when the user already has a monthly budget", async () => {
    const req = {
      user: { id: "user123" },
      body: { budget: "500" },
    };

    for (const validator of BudgetValidator) {
      await validator.run(req);
    }

    const duplicateError = Object.assign(new Error("Duplicate budget"), {
      code: 11000,
    });
    vi.spyOn(Budget, "create").mockRejectedValue(duplicateError);

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const next = vi.fn();

    await setMonthlyBudget(req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      message: "A monthly budget already exists",
      data: { budget: null },
    });
    expect(next).not.toHaveBeenCalled();
  });
});

describe("getCategoryBudget", () => {
  test("returns all category budgets for the authenticated user", async () => {
    const budgets = [
      { _id: "budget123", category: "Food", limit: 500, user: "user123" },
      { _id: "budget456", category: "Travel", limit: 300, user: "user123" },
    ];
    const lean = vi.fn().mockResolvedValue(budgets);
    const select = vi.fn().mockReturnValue({ lean });
    vi.spyOn(Budget, "find").mockReturnValue({ select });

    const req = { user: { id: "user123" } };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    await getCategoryBudget(req, res, vi.fn());

    expect(Budget.find).toHaveBeenCalledWith({
      user: "user123",
      category: { $ne: null },
    });
    expect(select).toHaveBeenCalledWith("limit category user _id");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Category Budgets retrieved successfully",
      data: { budgets },
    });
  });

  test("returns an empty list when the user has no category budgets", async () => {
    const lean = vi.fn().mockResolvedValue([]);
    const select = vi.fn().mockReturnValue({ lean });
    vi.spyOn(Budget, "find").mockReturnValue({ select });

    const req = { user: { id: "user123" } };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    await getCategoryBudget(req, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Category Budgets retrieved successfully",
      data: { budgets: [] },
    });
  });
});
