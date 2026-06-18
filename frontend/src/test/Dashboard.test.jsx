import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import Dashboard from "../pages/Dashboard";

vi.mock("../api/dashboardApi", () => ({
  dashboardApi: {
    getSummary: vi.fn().mockResolvedValue({
      data: {
        total_products: 4,
        total_categories: 3,
        total_suppliers: 3,
        total_warehouses: 3,
        low_stock_products: 2,
        total_stock_value: "891000.00",
      },
    }),
  },
}));

vi.mock("../api/stockApi", () => ({
  stockApi: {
    transactions: vi.fn().mockResolvedValue({ data: [] }),
    lowStock: vi.fn().mockResolvedValue({ data: [] }),
  },
}));

vi.mock("../api/productApi", () => ({
  productApi: {
    list: vi.fn().mockResolvedValue({ data: [] }),
  },
}));

describe("Dashboard", () => {
  it("renders summary cards", async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Total Products")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Low Stock Products")).toBeInTheDocument();
  });
});
