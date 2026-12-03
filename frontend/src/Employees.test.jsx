
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Employees from "./Employees";

describe("ACME Employee Management", () => {
  beforeEach(() => {
    localStorage.setItem("auth_token", "test-token");
    globalThis.fetch = vi.fn();
  });

  it("displays employees returned by the API", async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            id: 1,
            employee_code: "EMP00001",
            first_name: "John",
            last_name: "Doe",
            email: "john@acme.com",
            active: true,
            department: { name: "Engineering" },
            country: { name: "India" },
          },
        ],
        meta: { page: 1, total_pages: 1, total_count: 1 },
      }),
    });

    render(<Employees />);

    expect(await screen.findByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("EMP00001")).toBeInTheDocument();
    expect(screen.getByText("Engineering")).toBeInTheDocument();
  });

  it("searches employees by keyword", async () => {
    const user = userEvent.setup();

    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [],
        meta: { page: 1, total_pages: 1, total_count: 0 },
      }),
    });

    render(<Employees />);

    // Wait until the initial employee loading finishes
    const searchInput = await screen.findByPlaceholderText(
      "Search by name, code or email",
    );

    await user.type(searchInput, "John");

    await user.click(screen.getByRole("button", { name: /^search$/i }));

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenLastCalledWith(
        expect.stringContaining("search=John"),
        expect.any(Object),
      );
    });
  });

  it("creates a new employee", async () => {
  const user = userEvent.setup();

  globalThis.fetch
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: [],
        meta: { page: 1, total_pages: 1, total_count: 0 },
      }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          id: 2,
          employee_code: "EMP00002",
          first_name: "Jane",
          last_name: "Smith",
          email: "jane@acme.com",
        },
      }),
    });

  render(<Employees />);

  await user.click(await screen.findByRole("button", { name: /add employee/i }));

  await user.type(screen.getByLabelText("Employee Code"), "EMP00002");
  await user.type(screen.getByLabelText("First Name"), "Jane");
  await user.type(screen.getByLabelText("Last Name"), "Smith");
  await user.type(screen.getByLabelText("Email"), "jane@acme.com");
  await user.type(screen.getByLabelText("Department ID"), "1");
  await user.type(screen.getByLabelText("Country ID"), "1");
  await user.type(screen.getByLabelText("Joining Date"), "2026-12-01");

  await user.click(screen.getByRole("button", { name: /save employee/i }));

  await waitFor(() => {
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "/api/v1/employees",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer test-token",
        }),
      }),
    );
  });

  const requestOptions = globalThis.fetch.mock.calls.find(
    ([url, options]) => url === "/api/v1/employees" && options?.method === "POST",
  )?.[1];

  expect(JSON.parse(requestOptions.body)).toMatchObject({
    employee_code: "EMP00002",
    first_name: "Jane",
    last_name: "Smith",
    email: "jane@acme.com",
    department_id: 1,
    country_id: 1,
    joining_date: "2026-12-01",
  });
});

  it("opens an employee for editing", async () => {
    const user = userEvent.setup();

    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            id: 1,
            employee_code: "EMP00001",
            first_name: "John",
            last_name: "Doe",
            email: "john@acme.com",
            active: true,
            department: { name: "Engineering" },
            country: { name: "India" },
          },
        ],
        meta: { page: 1, total_pages: 1, total_count: 1 },
      }),
    });

    render(<Employees />);

    await user.click(await screen.findByRole("button", { name: /edit/i }));

    expect(screen.getByLabelText(/first name/i)).toHaveValue("John");
    expect(screen.getByLabelText(/last name/i)).toHaveValue("Doe");
    expect(screen.getByLabelText(/email/i)).toHaveValue("john@acme.com");
  });
});
