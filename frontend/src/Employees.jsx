
import { useCallback, useEffect, useState } from "react";
import "./Employees.css";

function Employees({ onBack }) {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [countryId, setCountryId] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

      if (!response.ok) {
        throw new Error("Unable to load employees");
      }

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
        if (!response.ok) {
          throw new Error("Unable to load employees");
        }

        return response.json();
      })
      .then((result) => {
        setEmployees(result.data || result.employees || []);
        setPagination(result.meta || result.pagination || {});
        setError("");
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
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

  return (
    <main className="employees-page">
      <header className="employees-header">
        <div>
          <h1>Employees</h1>
          <p>Manage your organization's employees</p>
        </div>

        {onBack && (
          <button className="back-button" onClick={onBack}>
            Back to Dashboard
          </button>
        )}
      </header>

      <form className="employee-filters" onSubmit={handleSearch}>
        <input
          aria-label="Search employees"
          placeholder="Search name, email or employee code"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <input
          aria-label="Department ID"
          type="number"
          min="1"
          placeholder="Department ID"
          value={departmentId}
          onChange={(event) => setDepartmentId(event.target.value)}
        />

        <input
          aria-label="Country ID"
          type="number"
          min="1"
          placeholder="Country ID"
          value={countryId}
          onChange={(event) => setCountryId(event.target.value)}
        />

        <select
          aria-label="Employee status"
          value={active}
          onChange={(event) => setActive(event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <button type="submit">Search</button>
      </form>

      {error && (
        <p role="alert" className="employee-error">
          {error}
        </p>
      )}

      <div className="employee-table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Employee Code</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Country</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading employees...</td>
              </tr>
            ) : employees.length === 0 ? (
              <tr>
                <td colSpan="6">No employees found</td>
              </tr>
            ) : (
              employees.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.employee_code}</td>
                  <td>
                    {employee.first_name} {employee.last_name}
                  </td>
                  <td>{employee.email}</td>
                  <td>
                    {employee.department?.name || employee.department_name}
                  </td>
                  <td>
                    {employee.country?.name || employee.country_name}
                  </td>
                  <td>
                    <span
                      className={
                        employee.active ? "status-active" : "status-inactive"
                      }
                    >
                      {employee.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button
          disabled={page <= 1 || loading}
          onClick={() => changePage(page - 1)}
        >
          Previous
        </button>

        <span>
          Page {page}
          {pagination.total_pages
            ? ` of ${pagination.total_pages}`
            : ""}
        </span>

        <button
          disabled={
            loading ||
            (pagination.total_pages
              ? page >= pagination.total_pages
              : employees.length < 10)
          }
          onClick={() => changePage(page + 1)}
        >
          Next
        </button>
      </div>
    </main>
  );
}

export default Employees;
