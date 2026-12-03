# ACME Employee Management — Architecture

## 1. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Ruby on Rails 8 API |
| Database | PostgreSQL |
| Authentication | Rails signed tokens |
| Password security | bcrypt |
| Backend testing | RSpec |
| Frontend testing | Vitest + Testing Library |
| Code quality | ESLint |
| Background processing | Not required for the current scope |

## 2. High-Level Architecture

```text
             HR Manager
                  |
                  v
          React Application
             (Vite)
                  |
             HTTP / JSON
                  |
                  v
          Rails API Backend
                  |
          Authentication Layer
                  |
          API Controllers
                  |
             ActiveRecord
                  |
                  v
              PostgreSQL
                  |
        +---------+---------+
        |                   |
    Employees          Salary Records
        |                   |
    Departments           History
        |
     Countries
```

## 3. Backend Organization

The backend follows Rails conventions:

- Models: business entities, relationships and validations.
- Controllers: API request handling and response serialization.
- Concerns: reusable authentication behavior.
- Factories: deterministic test data creation.
- Seeds: bulk generation of demonstration data.

Important domain models:

- Employee
- SalaryRecord
- Department
- Country
- User
- AuditLog

## 4. API Design

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/v1/login | HR Manager login |
| GET | /api/v1/dashboard | Dashboard metrics |
| GET | /api/v1/employees | Employee listing, search and filters |
| POST | /api/v1/employees | Create employee |
| GET | /api/v1/employees/:id | Employee details and salary history |
| PATCH | /api/v1/employees/:id | Update employee |
| POST | /api/v1/employees/:id/salary | Create salary record |

## 5. Salary Data Model

Salary records are stored separately from employees.

Each salary record contains:

- Employee reference
- Annual salary
- Currency
- Effective start date
- Effective end date

A salary change closes the previous current record and creates a new record within a database transaction.

This preserves historical compensation information rather than overwriting it.

## 6. Scalability Considerations

The application is designed for the initial requirement of 10,000 employees.

- Paginated employee queries.
- Maximum page size to prevent oversized responses.
- Database indexes for frequently queried fields.
- Eager loading of department and country associations.
- Bulk insertion during seed generation.
- Aggregated database queries for dashboard metrics.

## 7. Future Improvements

- Background jobs for large imports.
- Redis caching for frequently requested dashboard metrics.
- Advanced reporting and exports.
- More granular role-based access control.
- Audit history for all sensitive employee changes.