import { afterEach, describe, expect, test, vi } from "vitest";
import { setMonthlyBudget } from "../../../src/controllers/budgets.controller.js";
import { Budget } from "../../../src/models/budget.model.js";
import { BudgetValidator } from "../../../src/middleware/validators/budget.validator.js";

afterEach(() => {
  vi.restoreAllMocks();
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
