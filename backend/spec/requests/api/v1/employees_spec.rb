
require "rails_helper"

RSpec.describe "API V1 Employees", type: :request do
  describe "GET /api/v1/employees" do
    it "returns a list of employees" do
      create_list(:employee, 3)

      get "/api/v1/employees", headers: auth_headers

      expect(response).to have_http_status(:ok)

      json = JSON.parse(response.body)
      expect(json["data"].size).to eq(3)
    end

    it "supports pagination" do
      create_list(:employee, 25)

      get "/api/v1/employees",
          params: { page: 1, per_page: 10 },
          headers: auth_headers

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(10)
      expect(json["meta"]["current_page"]).to eq(1)
      expect(json["meta"]["per_page"]).to eq(10)
      expect(json["meta"]["total_count"]).to eq(25)
      expect(json["meta"]["total_pages"]).to eq(3)
    end

    it "searches employees by name, email, or employee code" do
      create(
        :employee,
        first_name: "Ravi",
        last_name: "Sharma",
        employee_code: "EMP-SEARCH",
        email: "ravi.search@example.com"
      )

      get "/api/v1/employees",
          params: { q: "EMP-SEARCH" },
          headers: auth_headers

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(1)
      expect(json["data"].first["employee_code"]).to eq("EMP-SEARCH")
    end

    it "filters employees by department" do
      department = create(:department)
      create(:employee, department: department)
      create(:employee)

      get "/api/v1/employees",
          params: { department_id: department.id },
          headers: auth_headers

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(1)
      expect(json["data"].first["department_id"]).to eq(department.id)
    end

    it "filters employees by country" do
      country = create(:country)
      create(:employee, country: country)
      create(:employee)

      get "/api/v1/employees",
          params: { country_id: country.id },
          headers: auth_headers

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(1)
      expect(json["data"].first["country_id"]).to eq(country.id)
    end

    it "filters employees by active status" do
      create(:employee, active: true)
      create(:employee, active: false)

      get "/api/v1/employees",
          params: { active: false },
          headers: auth_headers

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(1)
      expect(json["data"].first["active"]).to be false
    end

    it "does not allow more than 100 employees per page" do
      create_list(:employee, 2)

      get "/api/v1/employees",
          params: { per_page: 500 },
          headers: auth_headers

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(2)
      expect(json["meta"]["per_page"]).to eq(100)
    end
  end

  describe "POST /api/v1/employees" do
    let(:department) { create(:department) }
    let(:country) { create(:country) }

    let(:valid_params) do
      {
        employee_code: "EMP1001",
        first_name: "Rahul",
        last_name: "Sharma",
        email: "rahul@example.com",
        department_id: department.id,
        country_id: country.id,
        joining_date: Date.current,
        active: true
      }
    end

    it "creates an employee with valid attributes" do
      expect {
        post "/api/v1/employees",
             params: { employee: valid_params },
             headers: auth_headers
      }.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)

      json = JSON.parse(response.body)
      expect(json["data"]["employee_code"]).to eq("EMP1001")
    end

    it "returns validation errors for invalid attributes" do
      invalid_params = valid_params.merge(email: "invalid-email")

      expect {
        post "/api/v1/employees",
             params: { employee: invalid_params },
             headers: auth_headers
      }.not_to change(Employee, :count)

      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe "PATCH /api/v1/employees/:id" do
    let(:employee) { create(:employee) }

    it "updates employee attributes" do
      patch "/api/v1/employees/#{employee.id}",
            params: { employee: { first_name: "Updated Name" } },
            headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(employee.reload.first_name).to eq("Updated Name")
    end

    it "returns validation errors for invalid attributes" do
      patch "/api/v1/employees/#{employee.id}",
            params: { employee: { email: "invalid-email" } },
            headers: auth_headers

      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe "GET /api/v1/employees/:id" do
    let(:employee) { create(:employee) }

    it "returns employee details with salary history" do
      create(
        :salary_record,
        employee: employee,
        annual_salary: 100_000,
        effective_from: 1.year.ago.to_date,
        effective_to: 1.month.ago.to_date
      )

      create(
        :salary_record,
        employee: employee,
        annual_salary: 120_000,
        effective_from: 1.month.ago.to_date
      )

      get "/api/v1/employees/#{employee.id}", headers: auth_headers

      expect(response).to have_http_status(:ok)

      json = JSON.parse(response.body)

      expect(json["data"]["id"]).to eq(employee.id)
      expect(json["data"]["employee_code"]).to eq(employee.employee_code)
      expect(json["data"]["salary_history"].size).to eq(2)
      expect(json["data"]["salary_history"].first["annual_salary"]).to eq("120000.0")
    end

    it "returns not found for an unknown employee" do
      get "/api/v1/employees/999999", headers: auth_headers

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "POST /api/v1/employees/:id/salary" do
    let(:employee) { create(:employee) }

    before do
      create(
        :salary_record,
        employee: employee,
        annual_salary: 100_000,
        currency: "INR",
        effective_from: 1.year.ago.to_date
      )
    end

    it "creates a new salary record and closes the previous one" do
      expect {
        post "/api/v1/employees/#{employee.id}/salary",
             params: {
               salary: {
                 annual_salary: 120_000,
                 currency: "INR",
                 effective_from: Date.current
               }
             },
             headers: auth_headers
      }.to change(SalaryRecord, :count).by(1)

      expect(response).to have_http_status(:created)

      previous_record = employee.salary_records.order(:effective_from).first
      current_record = employee.salary_records.order(:effective_from).last

      expect(previous_record.reload.effective_to).to eq(Date.current)
      expect(current_record.annual_salary).to eq(120_000)
      expect(current_record.effective_to).to be_nil
    end

    it "rejects an invalid salary" do
      expect {
        post "/api/v1/employees/#{employee.id}/salary",
             params: {
               salary: {
                 annual_salary: -100,
                 currency: "INR",
                 effective_from: Date.current
               }
             },
             headers: auth_headers
      }.not_to change(SalaryRecord, :count)

      expect(response).to have_http_status(:unprocessable_entity)
    end
  end
end
