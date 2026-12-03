
import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import Dashboard from "./Dashboard";

describe("ACME Dashboard", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("auth_token", "test-token");
    globalThis.fetch = vi.fn();
  });

  it("displays employee statistics and salary summary", async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          employee_count: 10000,
          active_employees: 9000,
          inactive_employees: 1000,
          salary_summary: [
            {
              currency: "INR",
              total_salary: "5000000.0",
              average_salary: "50000.0",
            },
            {
              currency: "USD",
              total_salary: "200000.0",
              average_salary: "100000.0",
            },
          ],
          department_counts: [
            {
              department_id: 1,
              department: "Engineering",
              employee_count: 3000,
            },
          ],
          country_counts: [],
        },
      }),
    });

    render(<Dashboard />);

    expect(await screen.findByText("10,000")).toBeInTheDocument();
    expect(screen.getByText("9,000")).toBeInTheDocument();
    expect(screen.getByText("1,000")).toBeInTheDocument();
    expect(screen.getByText("Engineering")).toBeInTheDocument();
    expect(screen.getByText("INR")).toBeInTheDocument();

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith(
        "/api/v1/dashboard",
        expect.objectContaining({
          headers: {
            Authorization: "Bearer test-token",
          },
        })
      );
    });
  });
});
