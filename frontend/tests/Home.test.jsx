import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import Home from "../src/pages/Home";
import api from "../src/services/api";

vi.mock("../src/services/api", () => ({
  default: {
    get: vi.fn(),
  },
}));

vi.mock("../src/components/Navbar", () => ({
  default: () => null,
}));

const response = data => ({ data: { data } });

describe("Home", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockImplementation(path => {
      if (path === "/expenses/monthlyTotal") return Promise.resolve(response({ totalExpenses: 300 }));
      if (path === "/budgets/") return Promise.resolve(response({ budget: { limit: 500 } }));
      if (path === "/expenses/monthlyByCategory") {
        return Promise.resolve(response({
          categoryTotals: [
            { category: "Food", totalSpent: 125 },
            { category: "Travel", totalSpent: 175 },
          ],
        }));
      }
      return Promise.reject(new Error(`Unexpected API path: ${path}`));
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("shows the highest monthly category and its spend", async () => {
    render(<MemoryRouter><Home /></MemoryRouter>);

    expect(await screen.findByText("Travel")).toBeInTheDocument();
    expect(screen.getByText("₹175.00")).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith("/expenses/monthlyByCategory");
  });

  it("shows an error when monthly category spending cannot be fetched", async () => {
    api.get.mockImplementation(path => {
      if (path === "/expenses/monthlyByCategory") {
        return Promise.reject({
          isAxiosError: true,
          response: { status: 500 },
        });
      }
      if (path === "/expenses/monthlyTotal") return Promise.resolve(response({ totalExpenses: 300 }));
      return Promise.resolve(response({ budget: { limit: 500 } }));
    });

    render(<MemoryRouter><Home /></MemoryRouter>);

    expect(await screen.findByRole("alert")).toHaveTextContent("server encountered a problem");
  });
});
