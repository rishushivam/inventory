import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Login from "../pages/Login";

const loginMock = vi.fn();
const successMock = vi.fn();
const errorMock = vi.fn();

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    login: loginMock,
    isAuthenticated: false,
  }),
}));

vi.mock("../context/ToastContext", () => ({
  useToast: () => ({
    success: successMock,
    error: errorMock,
  }),
}));

describe("Login", () => {
  beforeEach(() => {
    loginMock.mockReset();
    successMock.mockReset();
    errorMock.mockReset();
  });

  it("submits default demo credentials", async () => {
    loginMock.mockResolvedValueOnce();
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Login />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(loginMock).toHaveBeenCalledWith("admin@example.com", "admin123");
    expect(successMock).toHaveBeenCalledWith("Signed in successfully.");
  });
});
