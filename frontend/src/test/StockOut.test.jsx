import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import StockOut from "../pages/StockOut";

const mocks = vi.hoisted(() => ({
  stockOut: vi.fn(),
  errorToast: vi.fn(),
}));

vi.mock("../api/productApi", () => ({
  productApi: {
    list: vi.fn().mockResolvedValue({
      data: [
        {
          id: 1,
          sku: "SKU-001",
          name: "Laptop",
          quantity: 1,
        },
      ],
    }),
  },
}));

vi.mock("../api/stockApi", () => ({
  stockApi: {
    stockOut: mocks.stockOut,
  },
}));

vi.mock("../context/ToastContext", () => ({
  useToast: () => ({
    success: vi.fn(),
    error: mocks.errorToast,
  }),
}));

describe("StockOut", () => {
  it("shows backend oversell error", async () => {
    mocks.stockOut.mockRejectedValueOnce({
      response: { data: { detail: "Stock out quantity cannot exceed available stock" } },
    });

    render(<StockOut />);

    await screen.findByRole("option", { name: /sku-001/i });
    await userEvent.selectOptions(screen.getByLabelText("Product"), "1");
    await userEvent.type(screen.getByLabelText("Quantity"), "2");
    await userEvent.click(screen.getByRole("button", { name: /record stock out/i }));

    expect(await screen.findByText("Stock out quantity cannot exceed available stock")).toBeInTheDocument();
    expect(mocks.errorToast).toHaveBeenCalledWith("Stock out quantity cannot exceed available stock");
  });
});
