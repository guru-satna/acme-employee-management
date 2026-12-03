# ACME – Employee & Salary Management

An employee and salary management application built with Ruby on Rails API and React.

## Features

- HR Manager authentication
- Dashboard with employee statistics
- Employee listing with pagination
- Employee search and filtering
- Create and update employee information
- View employee details
- Maintain employee salary history
- Update employee salaries with effective dates
- Support multiple currencies
- PostgreSQL database
- Automated backend and frontend tests

## Technology Stack

### Backend
- Ruby
- Ruby on Rails (API)
- PostgreSQL
- RSpec
- FactoryBot
- Faker
- BCrypt

### Frontend
- React
- Vite
- JavaScript
- CSS
- Vitest
- React Testing Library
- ESLint

## Project Structure

```text
acme-employee-management/
├── backend/
│   ├── app/
│   ├── config/
│   ├── db/
│   └── spec/
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prerequisites

Install the following:

- Ruby 3.3.4
- Rails 8
- PostgreSQL 16
- Node.js 22
- npm

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd acme-employee-management
```

### 2. Backend setup

```bash
cd backend

bundle install

rails db:create
rails db:migrate
rails db:seed
```

Start the Rails API:

```bash
rails server
```

Backend runs at:

`http://localhost:3000`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend

npm install
npm run dev
```

Frontend runs at the URL displayed by Vite, usually:

`http://localhost:5173`

The Vite development server proxies `/api` requests to the Rails backend.

## Authentication

The application uses HR Manager authentication.

- Login endpoint: `POST /api/v1/login`
- Authentication uses a signed bearer token.
- Protected API endpoints require:

```http
Authorization: Bearer <token>
```

## API Endpoints

Base URL: `/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/login` | HR Manager login |
| GET | `/dashboard` | Dashboard statistics |
| GET | `/employees` | List, search and filter employees |
| GET | `/employees/:id` | Employee details and salary history |
| POST | `/employees` | Create employee |
| PATCH | `/employees/:id` | Update employee |
| POST | `/employees/:id/salary` | Update employee salary |

Protected endpoints require authentication.

## Running Tests

### Backend tests

```bash
cd backend
bundle exec rspec
```

### Frontend tests

```bash
cd frontend
npm test -- --run
```

### Frontend lint

```bash
npm run lint
```

## Database Design

The application uses the following main tables:

- **users:** HR Manager authentication and roles
- **employees:** Employee information
- **departments:** Employee departments
- **countries:** Country and currency information
- **salary_records:** Employee salary history
- **audit_logs:** Audit log records

Salary records maintain effective dates so previous salary information remains available when a new salary is added.

## Development Notes

- Employee and salary data is stored in PostgreSQL.
- Salary updates are handled transactionally.
- Database constraints and model validations protect data integrity.
- Employee listing supports pagination and filtering.
- The frontend communicates with the backend through REST APIs.

## License

This project was developed as an employee and salary management assessment for ACME.