import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MonthlyBudgetSection from "../src/components/budgets/MonthlyBudgetSection";
import api from "../src/services/api";

vi.mock("../src/services/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const response = data => ({ data: { data } });

describe("MonthlyBudgetSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows the amount spent over the monthly budget", async () => {
    api.get.mockImplementation(path => Promise.resolve(
      path === "/expenses/monthlyTotal"
        ? response({ totalExpenses: 125 })
        : response({ budget: { limit: 100 } })
    ));

    render(<MonthlyBudgetSection />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Over budget by");
    expect(screen.getByRole("alert")).toHaveTextContent("₹25.00");
  });
});
