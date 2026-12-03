
import { useCallback, useEffect, useState } from "react";
import "./Employees.css";
import EmployeeDetails from "./EmployeeDetails";

const emptyForm = {
  employee_code: "",
  first_name: "",
  last_name: "",
  email: "",
  department_id: "",
  country_id: "",
  joining_date: "",
  active: true,
};

function Employees({ onBack }) {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [countryId, setCountryId] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);

  const loadEmployees = useCallback(async (currentPage, filters) => {
    const params = new URLSearchParams({
      page: String(currentPage),
      per_page: "10",
    });

    if (filters.search) params.set("search", filters.search);
    if (filters.active !== "") params.set("active", filters.active);
    if (filters.departmentId) {
      params.set("department_id", filters.departmentId);
    }
    if (filters.countryId) {
      params.set("country_id", filters.countryId);
    }

    try {
      const response = await fetch(`/api/v1/employees?${params}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });

      if (!response.ok) throw new Error("Unable to load employees");

      const result = await response.json();
      setEmployees(result.data || result.employees || []);
      setPagination(result.meta || result.pagination || {});
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/v1/employees?page=1&per_page=10", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load employees");
        return response.json();
      })
      .then((result) => {
        setEmployees(result.data || result.employees || []);
        setPagination(result.meta || result.pagination || {});
        setError("");
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    setLoading(true);

    loadEmployees(1, {
      search: search.trim(),
      active,
      departmentId,
      countryId,
    });
  }

  function changePage(nextPage) {
    setPage(nextPage);
    setLoading(true);

    loadEmployees(nextPage, {
      search: search.trim(),
      active,
      departmentId,
      countryId,
    });
  }

  function openCreateForm() {
    setEditingEmployee(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  }

  function openEditForm(employee) {
    setEditingEmployee(employee);
    setForm({
      employee_code: employee.employee_code || "",
      first_name: employee.first_name || "",
      last_name: employee.last_name || "",
      email: employee.email || "",
      department_id: String(
        employee.department_id || employee.department?.id || "",
      ),
      country_id: String(employee.country_id || employee.country?.id || ""),
      joining_date: employee.joining_date || "",
      active: employee.active ?? true,
    });
    setError("");
    setShowForm(true);
  }

  function handleFormChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSaveEmployee(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const isEditing = Boolean(editingEmployee);
    const url = isEditing
      ? `/api/v1/employees/${editingEmployee.id}`
      : "/api/v1/employees";

    try {
      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: JSON.stringify({
          ...form,
          department_id: Number(form.department_id),
          country_id: Number(form.country_id),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to save employee. Please check the details.",
        );
      }

      const savedEmployee = result.data || result.employee || result;

      if (isEditing) {
        setEmployees((current) =>
          current.map((employee) =>
            employee.id === editingEmployee.id ? savedEmployee : employee,
          ),
        );
      } else {
        setEmployees((current) => [savedEmployee, ...current]);
      }

      setShowForm(false);
      setEditingEmployee(null);
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const totalPages = pagination.total_pages || pagination.totalPages || 1;

  if (selectedEmployeeId) {
    return (
      <EmployeeDetails
        employeeId={selectedEmployeeId}
        onBack={() => setSelectedEmployeeId(null)}
      />
    );
  }

  if (loading) {
    return <p className="dashboard-loading">Loading employees...</p>;
  }

  return (
    <main className="employees-page">
      <header className="employees-header">
        <div>
          <h1>Employee Management</h1>
          <p>Manage employee information and records</p>
        </div>

        <div className="employee-header-actions">
          {onBack && (
            <button type="button" onClick={onBack}>
              Back to Dashboard
            </button>
          )}

          <button type="button" onClick={openCreateForm}>
            Add Employee
          </button>
        </div>
      </header>

      {error && <p className="error-message" role="alert">{error}</p>}

      {showForm && (
        <section className="employee-form-section">
          <h2>{editingEmployee ? "Edit Employee" : "Add New Employee"}</h2>

          <form onSubmit={handleSaveEmployee} className="employee-form">
            <div className="employee-form-grid">
              <div className="form-group">
                <label htmlFor="employee_code">Employee Code</label>
                <input
                  id="employee_code"
                  name="employee_code"
                  value={form.employee_code}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="first_name">First Name</label>
                <input
                  id="first_name"
                  name="first_name"
                  value={form.first_name}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="last_name">Last Name</label>
                <input
                  id="last_name"
                  name="last_name"
                  value={form.last_name}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="department_id">Department ID</label>
                <input
                  id="department_id"
                  name="department_id"
                  type="number"
                  min="1"
                  value={form.department_id}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="country_id">Country ID</label>
                <input
                  id="country_id"
                  name="country_id"
                  type="number"
                  min="1"
                  value={form.country_id}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="joining_date">Joining Date</label>
                <input
                  id="joining_date"
                  name="joining_date"
                  type="date"
                  value={form.joining_date}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group employee-active-field">
                <label htmlFor="active">Active Employee</label>
                <input
                  id="active"
                  name="active"
                  type="checkbox"
                  checked={form.active}
                  onChange={handleFormChange}
                />
              </div>
            </div>

            <div className="employee-form-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Employee"}
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <form className="employee-filters" onSubmit={handleSearch}>
        <div className="form-group">
          <label htmlFor="employee-search">Search Employees</label>
          <input
            id="employee-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, code or email"
          />
        </div>

        <div className="form-group">
          <label htmlFor="active-filter">Status</label>
          <select
            id="active-filter"
            value={active}
            onChange={(event) => setActive(event.target.value)}
          >
            <option value="">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        <div className="form-group">
        <label htmlFor="department-filter">Filter by Department ID</label>
        <input
          id="department-filter"
          type="number"
          value={departmentId}
          onChange={(event) => setDepartmentId(event.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="country-filter">Filter by Country ID</label>
        <input
          id="country-filter"
          type="number"
          value={countryId}
          onChange={(event) => setCountryId(event.target.value)}
        />
      </div>

        <button type="submit">Search</button>
      </form>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Employee Code</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Country</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan="7">No employees found.</td>
              </tr>
            ) : (
              employees.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.employee_code}</td>
                  <td>{employee.first_name} {employee.last_name}</td>
                  <td>{employee.email}</td>
                  <td>
                    {employee.department?.name || employee.department_name || "-"}
                  </td>
                  <td>
                    {employee.country?.name || employee.country_name || "-"}
                  </td>
                  <td>
                    <span className={employee.active ? "status-active" : "status-inactive"}>
                      {employee.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => setSelectedEmployeeId(employee.id)}
                    >
                      View
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(employee)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button
          type="button"
          onClick={() => changePage(page - 1)}
          disabled={page <= 1}
        >
          Previous
        </button>

        <span>Page {page} of {totalPages}</span>

        <button
          type="button"
          onClick={() => changePage(page + 1)}
          disabled={page >= totalPages}
        >
          Next
        </button>
      </div>
    </main>
  );
}

export default Employees;
