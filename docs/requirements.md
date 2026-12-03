# ACME Employee & Salary Management
## Product Requirements Document

### 1. Product Goal

Build a centralized web-based employee and salary management platform for ACME, an organization with 10,000 employees across multiple countries.

The application replaces spreadsheet-based salary management with a secure, reliable and searchable system that allows HR managers to manage employee information, maintain salary history and understand organizational salary distribution.

### 2. Primary User

**HR Manager**

The HR Manager is responsible for maintaining employee records, managing salary changes and reviewing salary information across departments and countries.

### 3. Scope and Features

**Authentication and Authorization**
- Secure HR Manager login.
- Protected API endpoints.
- Token-based authentication.

**Employee Management**
- View employees with pagination.
- Search by employee name, email and employee code.
- Filter by department, country and employment status.
- Create and update employee records.
- View individual employee details.

**Salary Management**
- Add new salary records for employees.
- Maintain historical salary information.
- Track salary effective dates.
- Preserve previous salary records when compensation changes.
- Support multiple currencies.

**Dashboard and Reporting**
- Total employee count.
- Active and inactive employee counts.
- Salary summaries grouped by currency.
- Employee distribution by department and country.

### 4. Non-Functional Requirements

- Support an initial dataset of 10,000 employees.
- Use a relational database to maintain data integrity.
- Implement pagination to avoid loading large employee datasets at once.
- Add database indexes for frequently queried fields.
- Use transactional salary updates.
- Maintain automated backend and frontend tests.
- Provide a responsive and maintainable user interface.

### 5. Deliberately Out of Scope

The following features are excluded from the initial release:

- Payroll processing and salary disbursement.
- Tax calculation and statutory compliance.
- Attendance and leave management.
- Employee self-service portal.
- Multiple organizational roles and approval workflows.
- Integration with external accounting or banking systems.
- Advanced analytics and predictive salary forecasting.

**Reasoning:** The assessment focuses on employee information, salary management and organizational salary visibility. Excluding these features keeps the initial solution focused while allowing future expansion.

### 6. Success Criteria

- HR Manager can securely access the application.
- HR Manager can manage employee records.
- Salary changes are recorded without losing historical information.
- Employee information can be searched and filtered efficiently.
- Dashboard provides useful organizational salary insights.
- The application can be initialized with 10,000 employee records.
- Core functionality is covered by automated tests.