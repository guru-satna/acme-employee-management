
module Api
  module V1
    class DashboardController < ApplicationController
      include Authentication

      def show
        render json: {
          data: {
            employee_count: Employee.count,
            active_employees: Employee.where(active: true).count,
            inactive_employees: Employee.where(active: false).count,
            salary_summary: salary_summary,
            department_counts: department_counts,
            country_counts: country_counts
          }
        }
      end

      private

      def salary_summary
        current_salaries = SalaryRecord.where(effective_to: nil)

        totals = current_salaries.group(:currency).sum(:annual_salary)
        averages = current_salaries.group(:currency).average(:annual_salary)

        totals.map do |currency, total|
          {
            currency: currency,
            total_salary: total.to_s,
            average_salary: averages[currency].to_s
          }
        end
      end

      def department_counts
        Department
          .left_joins(:employees)
          .group("departments.id", "departments.name")
          .order("departments.name")
          .count("employees.id")
          .map do |(id, name), count|
            {
              department_id: id,
              department: name,
              employee_count: count
            }
          end
      end

      def country_counts
        Country
          .left_joins(:employees)
          .group("countries.id", "countries.name")
          .order("countries.name")
          .count("employees.id")
          .map do |(id, name), count|
            {
              country_id: id,
              country: name,
              employee_count: count
            }
          end
      end
    end
  end
end
