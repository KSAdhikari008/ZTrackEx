import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CategoryBudgetSection from "../src/components/budgets/CategoryBudgetSection";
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

describe("CategoryBudgetSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows category spending and the overspend amount", async () => {
    api.get.mockImplementation(path => Promise.resolve(
      path === "/budgets/category"
        ? response({ budgets: [{ _id: "budget1", category: "Food", limit: 100 }] })
        : response({ categoryTotals: [{ category: "Food", totalSpent: 125 }] })
    ));

    render(<CategoryBudgetSection />);

    expect(await screen.findByText("Food")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Over budget by");
    expect(screen.getByRole("alert")).toHaveTextContent("₹25.00");
  });

  it("prompts users without budgets and lets them add a category budget", async () => {
    api.get.mockResolvedValueOnce(response({ budgets: [] }));
    api.get.mockResolvedValueOnce(response({ categoryTotals: [] }));
    api.post.mockResolvedValue(response({
      budget: { _id: "budget2", category: "Rent", limit: 500 },
    }));

    render(<CategoryBudgetSection />);

    expect(await screen.findByText(/No category budgets yet/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add budget" }));
    const categoryInput = screen.getByLabelText("Category");
    const budgetInput = screen.getByLabelText("Budget limit");
    expect(budgetInput).toHaveAttribute("max", "10000000");
    fireEvent.change(categoryInput, { target: { value: "Rent" } });
    fireEvent.change(budgetInput, { target: { value: "10000000.01" } });
    fireEvent.submit(budgetInput.closest("form"));

    expect(await screen.findByRole("alert")).toHaveTextContent("₹1,00,00,000.00");
    expect(api.post).not.toHaveBeenCalled();

    fireEvent.change(budgetInput, { target: { value: "500" } });
    fireEvent.click(screen.getByRole("button", { name: "Save budget" }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/budgets/category", { category: "Rent", budget: 500 });
    });
    expect(await screen.findByRole("heading", { name: "Rent" })).toBeInTheDocument();
  });

  it("updates and confirms deletion of a category budget", async () => {
    api.get.mockImplementation(path => Promise.resolve(
      path === "/budgets/category"
        ? response({ budgets: [{ _id: "budget1", category: "Food", limit: 100 }] })
        : response({ categoryTotals: [] })
    ));
    api.patch.mockResolvedValue(response({
      budget: { _id: "budget1", category: "Food", limit: 150 },
    }));
    api.delete.mockResolvedValue({});

    render(<CategoryBudgetSection />);

    fireEvent.click(await screen.findByRole("button", { name: "Edit Food budget" }));
    const budgetInput = screen.getByLabelText("Budget limit");
    expect(budgetInput).toHaveAttribute("max", "10000000");
    fireEvent.change(budgetInput, { target: { value: "150" } });
    fireEvent.click(screen.getByRole("button", { name: "Save budget" }));

    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith("/budgets/category", { category: "Food", budget: 150 });
    });
    expect(await screen.findAllByText("₹150.00")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Delete Food budget" }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith("/budgets/category", { data: { category: "Food" } });
    });
    expect(await screen.findByText(/No category budgets yet/)).toBeInTheDocument();
  });
});
