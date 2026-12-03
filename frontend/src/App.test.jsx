
import { render, screen } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import App from "./App";

describe("ACME Login", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("displays the login form", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /acme/i })
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /login/i })
    ).toBeInTheDocument();
  });
});
