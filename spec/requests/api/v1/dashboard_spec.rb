
require "rails_helper"

RSpec.describe "API V1 Dashboard", type: :request do
  describe "GET /api/v1/dashboard" do
    it "returns employee statistics" do
      create(:employee, active: true)
      create(:employee, active: true)
      create(:employee, active: false)

      get "/api/v1/dashboard", headers: auth_headers

      expect(response).to have_http_status(:ok)

      json = JSON.parse(response.body)

      expect(json["data"]["employee_count"]).to eq(3)
      expect(json["data"]["active_employees"]).to eq(2)
      expect(json["data"]["inactive_employees"]).to eq(1)
    end

    it "returns salary summaries grouped by currency" do
      employee_one = create(:employee)
      employee_two = create(:employee)
      employee_three = create(:employee)

      create(
        :salary_record,
        employee: employee_one,
        annual_salary: 100_000,
        currency: "INR"
      )

      create(
        :salary_record,
        employee: employee_two,
        annual_salary: 200_000,
        currency: "INR"
      )

      create(
        :salary_record,
        employee: employee_three,
        annual_salary: 5_000,
        currency: "USD"
      )

      get "/api/v1/dashboard", headers: auth_headers

      json = JSON.parse(response.body)
      summaries = json["data"]["salary_summary"]

      inr_summary = summaries.find { |item| item["currency"] == "INR" }
      usd_summary = summaries.find { |item| item["currency"] == "USD" }

      expect(inr_summary["total_salary"]).to eq("300000.0")
      expect(inr_summary["average_salary"]).to eq("150000.0")
      expect(usd_summary["total_salary"]).to eq("5000.0")
    end

    it "returns employee counts grouped by department" do
      department = create(:department)
      create_list(:employee, 2, department: department)

      get "/api/v1/dashboard", headers: auth_headers

      json = JSON.parse(response.body)
      department_data = json["data"]["department_counts"]

      result = department_data.find do |item|
        item["department"] == department.name
      end

      expect(result["employee_count"]).to eq(2)
    end

    it "returns employee counts grouped by country" do
      country = create(:country)
      create_list(:employee, 2, country: country)

      get "/api/v1/dashboard", headers: auth_headers

      json = JSON.parse(response.body)
      country_data = json["data"]["country_counts"]

      result = country_data.find do |item|
        item["country"] == country.name
      end

      expect(result["employee_count"]).to eq(2)
    end
  end
end
