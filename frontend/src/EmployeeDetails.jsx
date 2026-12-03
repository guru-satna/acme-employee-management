import { useEffect, useState } from "react";
import "./EmployeeDetails.css";

function EmployeeDetails({ employeeId, onBack }) {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    annual_salary: "",
    currency: "INR",
    effective_from: new Date().toISOString().slice(0, 10),
  });

  const token = localStorage.getItem("auth_token");

  async function loadEmployee() {
    try {
      const response = await fetch(`/api/v1/employees/${employeeId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Unable to load employee details");

      const result = await response.json();
      setEmployee(result.data || result.employee || result);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/v1/employees/${employeeId}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load employee details");
        return response.json();
      })
      .then((result) => {
        setEmployee(result.data || result.employee || result);
        setError("");
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [employeeId, token]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSalaryUpdate(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/v1/employees/${employeeId}/salary`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          salary: {
            annual_salary: form.annual_salary,
            currency: form.currency,
            effective_from: form.effective_from,
          },
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Unable to update salary");
      }

      setForm((current) => ({ ...current, annual_salary: "" }));
      await loadEmployee();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="dashboard-loading">Loading employee details...</p>;
  if (error && !employee) return <p className="error-message">{error}</p>;
  if (!employee) return null;

  const salaryRecords =
    employee.salary_history ||
    employee.salary_records ||
    employee.salaries ||
    [];

  return (
    <main className="employee-details-page">
      <header className="employees-header">
        <div>
          <h1>Employee Details</h1>
          <p>View employee information and salary history</p>
        </div>
        {onBack && (
          <button type="button" onClick={onBack}>Back to Employees</button>
        )}
      </header>

      {error && <p className="error-message" role="alert">{error}</p>}

      <section className="employee-detail-card">
        <h2>{employee.first_name} {employee.last_name}</h2>
        <div className="employee-detail-grid">
          <p><strong>Employee Code:</strong> {employee.employee_code}</p>
          <p><strong>Email:</strong> {employee.email}</p>
          <p><strong>Department:</strong> {employee.department?.name || employee.department_name || "-"}</p>
          <p><strong>Country:</strong> {employee.country?.name || employee.country_name || "-"}</p>
          <p><strong>Joining Date:</strong> {employee.joining_date}</p>
          <p><strong>Status:</strong> {employee.active ? "Active" : "Inactive"}</p>
        </div>
      </section>

      <section className="salary-history-section">
        <h2>Salary History</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Annual Salary</th>
                <th>Currency</th>
                <th>Effective From</th>
                <th>Effective To</th>
              </tr>
            </thead>
            <tbody>
              {salaryRecords.length === 0 ? (
                <tr><td colSpan="4">No salary history found.</td></tr>
              ) : (
                salaryRecords.map((salary) => (
                  <tr key={salary.id}>
                    <td>{salary.annual_salary}</td>
                    <td>{salary.currency}</td>
                    <td>{salary.effective_from}</td>
                    <td>{salary.effective_to || "Current"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="salary-update-section">
        <h2>Update Salary</h2>
        <form onSubmit={handleSalaryUpdate} className="salary-update-form">
          <div className="form-group">
            <label htmlFor="annual_salary">Annual Salary</label>
            <input
              id="annual_salary"
              name="annual_salary"
              type="number"
              min="0.01"
              step="0.01"
              value={form.annual_salary}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="currency">Currency</label>
            <select
              id="currency"
              name="currency"
              value={form.currency}
              onChange={handleChange}
              required
            >
              <option value="INR">INR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="effective_from">Effective From</label>
            <input
              id="effective_from"
              name="effective_from"
              type="date"
              value={form.effective_from}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={saving}>
            {saving ? "Updating..." : "Update Salary"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default EmployeeDetails;