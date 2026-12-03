# Engineering Decisions and Trade-offs

## 1. Rails API Instead of a Monolithic Application

**Decision:** Use Rails in API mode with a separate React frontend.

**Reasoning:**
- Clear separation between frontend and backend.
- Independent API testing.
- Easier future integration with mobile or other clients.
- Rails provides mature ActiveRecord, validations and database transaction support.

**Trade-off:** Requires maintaining separate frontend and backend applications.

## 2. PostgreSQL as the Database

**Decision:** Use PostgreSQL as the relational database.

**Reasoning:**
- Strong relational integrity.
- Transactions for salary updates.
- Support for JSONB and useful indexing capabilities.
- Suitable for employee and salary-history relationships.

## 3. Separate Salary Records

**Decision:** Store salary history in a dedicated salary_records table.

**Reasoning:**
Overwriting an employee's salary would destroy historical compensation information.

A separate table allows the application to retain previous salaries and their effective dates.

**Trade-off:** Salary reporting requires additional queries and associations.

## 4. Pagination and Search

**Decision:** Implement server-side pagination and filtering.

**Reasoning:**
Loading all 10,000 employees into the browser is unnecessary.

The backend applies search and filters before pagination, reducing response size and database transfer overhead.

## 5. Transactional Salary Updates

**Decision:** Use database transactions and row locking when changing salary records.

**Reasoning:**
The previous salary record must be closed and the new salary record created consistently.

If an operation fails, the transaction prevents a partially completed salary change.

## 6. Bulk Seed Generation

**Decision:** Use bulk database insertion for generating the initial employee dataset.

**Reasoning:**
Creating 10,000 records through individual model callbacks would add unnecessary overhead.

Bulk insertion improves seed execution speed.

**Trade-off:** Bulk insertion bypasses normal ActiveRecord validations and callbacks, so seed data must be generated with valid values.

## 7. Testing Strategy

**Decision:** Use RSpec for backend tests and Vitest with React Testing Library for frontend tests.

**Reasoning:**
- Backend tests verify models, API behavior and business rules.
- Frontend tests verify user interactions and rendered behavior.
- Tests remain independent of external services.

## 8. Current Limitations

The current application is an initial HR management system, not a complete enterprise HR platform.

Future iterations could introduce background processing, caching, advanced audit reporting, payroll integrations and more granular authorization.