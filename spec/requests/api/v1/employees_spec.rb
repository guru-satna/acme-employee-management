
require "rails_helper"

RSpec.describe "API V1 Employees", type: :request do
  describe "GET /api/v1/employees" do
    it "returns a list of employees" do
      create_list(:employee, 3)

      get "/api/v1/employees"

      expect(response).to have_http_status(:ok)

      json = JSON.parse(response.body)
      expect(json["data"].size).to eq(3)
    end

    it "supports pagination" do
      create_list(:employee, 25)

      get "/api/v1/employees", params: { page: 1, per_page: 10 }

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

      get "/api/v1/employees", params: { q: "EMP-SEARCH" }

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(1)
      expect(json["data"].first["employee_code"]).to eq("EMP-SEARCH")
    end

    it "filters employees by department" do
      department = create(:department)
      create(:employee, department: department)
      create(:employee)

      get "/api/v1/employees", params: { department_id: department.id }

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(1)
      expect(json["data"].first["department_id"]).to eq(department.id)
    end

    it "filters employees by country" do
      country = create(:country)
      create(:employee, country: country)
      create(:employee)

      get "/api/v1/employees", params: { country_id: country.id }

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(1)
      expect(json["data"].first["country_id"]).to eq(country.id)
    end

    it "filters employees by active status" do
      create(:employee, active: true)
      create(:employee, active: false)

      get "/api/v1/employees", params: { active: false }

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(1)
      expect(json["data"].first["active"]).to be false
    end

    it "does not allow more than 100 employees per page" do
      create_list(:employee, 2)

      get "/api/v1/employees", params: { per_page: 500 }

      json = JSON.parse(response.body)

      expect(json["data"].size).to eq(2)
      expect(json["meta"]["per_page"]).to eq(100)
    end
  end
end
