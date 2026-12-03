import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import EmployeeDetails from "./EmployeeDetails";

describe("ACME Employee Details and Salary Management", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("auth_token", "test-token");
    globalThis.fetch = vi.fn();
  });

  it("displays employee details and salary history", async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          id: 1,
          employee_code: "EMP00001",
          first_name: "John",
          last_name: "Doe",
          email: "john@acme.com",
          department: { name: "Engineering" },
          country: { name: "India" },
          joining_date: "2024-01-15",
          active: true,
          salary_records: [
            {
              id: 1,
              annual_salary: "1200000.00",
              currency: "INR",
              effective_from: "2024-01-15",
              effective_to: null,
            },
          ],
        },
      }),
    });

    render(<EmployeeDetails employeeId={1} />);

    expect(await screen.findByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("EMP00001")).toBeInTheDocument();
    expect(screen.getByText("Engineering")).toBeInTheDocument();
    expect(screen.getByText("1200000.00")).toBeInTheDocument();
    expect(screen.getByText("INR")).toBeInTheDocument();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      "/api/v1/employees/1",
      expect.objectContaining({
        headers: { Authorization: "Bearer test-token" },
      }),
    );
  });

  it("updates an employee's salary", async () => {
    const user = userEvent.setup();

    globalThis.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 1,
            employee_code: "EMP00001",
            first_name: "John",
            last_name: "Doe",
            email: "john@acme.com",
            department: { name: "Engineering" },
            country: { name: "India" },
            joining_date: "2024-01-15",
            active: true,
            salary_records: [],
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 2,
            annual_salary: "1500000.00",
            currency: "INR",
            effective_from: "2026-12-03",
            effective_to: null,
          },
        }),
      });

    render(<EmployeeDetails employeeId={1} />);

    await screen.findByText("John Doe");

    await user.type(screen.getByLabelText(/annual salary/i), "1500000");
    await user.selectOptions(screen.getByLabelText(/currency/i), "INR");
    await user.type(
      screen.getByLabelText(/effective from/i),
      "2026-12-03",
    );

    await user.click(
      screen.getByRole("button", { name: /update salary/i }),
    );

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith(
        "/api/v1/employees/1/salary",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            Authorization: "Bearer test-token",
            "Content-Type": "application/json",
          }),
        }),
      );
    });

    const requestOptions = globalThis.fetch.mock.calls.find(
      ([url, options]) =>
        url === "/api/v1/employees/1/salary" &&
        options?.method === "POST",
    )?.[1];

    expect(JSON.parse(requestOptions.body)).toMatchObject({
      annual_salary: "1500000",
      currency: "INR",
      effective_from: "2026-12-03",
    });
  });
});