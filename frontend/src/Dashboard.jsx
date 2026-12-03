
import { useEffect, useState } from "react";
import "./Dashboard.css";
import Employees from "./Employees";

function Dashboard({ onLogout }) {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [showEmployees, setShowEmployees] = useState(false);

  // Load dashboard data when the component mounts.
  useEffect(() => {
    async function loadDashboard() {
      try {
        const token = localStorage.getItem("auth_token");

        const response = await fetch("/api/v1/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Unable to load dashboard");
        }

        const result = await response.json();
        setDashboard(result.data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadDashboard();
  }, []);

  // Show employee management when requested.
  if (showEmployees) {
    return (
      <Employees onBack={() => setShowEmployees(false)} />
    );
  }

  if (error) {
    return <p className="dashboard-error">{error}</p>;
  }

  if (!dashboard) {
    return <p className="dashboard-loading">Loading dashboard...</p>;
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>ACME Dashboard</h1>
          <p>Employee and salary overview</p>
        </div>

        <div>
          <button onClick={() => setShowEmployees(true)}>
            Manage Employees
          </button>

          <button
            className="logout-button"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard
          title="Total Employees"
          value={dashboard.employee_count}
        />

        <StatCard
          title="Active Employees"
          value={dashboard.active_employees}
        />

        <StatCard
          title="Inactive Employees"
          value={dashboard.inactive_employees}
        />
      </section>

      <section className="dashboard-section">
        <h2>Salary Summary</h2>

        <div className="salary-grid">
          {dashboard.salary_summary.map((salary) => (
            <article className="salary-card" key={salary.currency}>
              <h3>{salary.currency}</h3>

              <p>Total Annual Salary</p>
              <strong>
                {Number(salary.total_salary).toLocaleString()}
              </strong>

              <p>Average Annual Salary</p>
              <strong>
                {Number(salary.average_salary).toLocaleString()}
              </strong>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Employees by Department</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Employees</th>
              </tr>
            </thead>

            <tbody>
              {dashboard.department_counts.map((department) => (
                <tr key={department.department_id}>
                  <td>{department.department}</td>
                  <td>
                    {department.employee_count.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function StatCard({ title, value }) {
  return (
    <article className="stat-card">
      <p>{title}</p>
      <h2>{value.toLocaleString()}</h2>
    </article>
  );
}

export default Dashboard;
