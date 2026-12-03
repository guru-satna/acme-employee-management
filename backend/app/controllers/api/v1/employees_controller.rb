module Api
  module V1
    class EmployeesController < ApplicationController
      include Authentication
      DEFAULT_PER_PAGE = 20
      MAX_PER_PAGE = 100

      rescue_from ActiveRecord::RecordNotFound do
        render json: { error: "Employee not found" }, status: :not_found
      end

      def index
        employees = Employee.includes(:department, :country)
                            .order(created_at: :desc)

        employees = apply_search(employees)
        employees = apply_filters(employees)

        total_count = employees.count

        page = [params[:page].to_i, 1].max
        per_page = params[:per_page].present? ?
          params[:per_page].to_i.clamp(1, MAX_PER_PAGE) :
          DEFAULT_PER_PAGE

        paginated_employees = employees
                              .offset((page - 1) * per_page)
                              .limit(per_page)

        render json: {
          data: paginated_employees.map { |employee| employee_json(employee) },
          meta: {
            current_page: page,
            per_page: per_page,
            total_count: total_count,
            total_pages: (total_count.to_f / per_page).ceil
          }
        }
      end

      def create
        employee = Employee.new(employee_params)

        if employee.save
          render json: {
            data: employee_json(employee)
          }, status: :created
        else
          render json: {
            errors: employee.errors.full_messages
          }, status: :unprocessable_entity
        end
      end

      def show
        employee = Employee.includes(:department, :country, :salary_records)
                          .find(params[:id])

        render json: {
          data: employee_json(employee).merge(
            salary_history: employee.salary_records
                                    .order(effective_from: :desc)
                                    .map do |record|
              {
                id: record.id,
                annual_salary: record.annual_salary,
                currency: record.currency,
                effective_from: record.effective_from,
                effective_to: record.effective_to
              }
            end
          )
        }
      end

      def update
        employee = Employee.find(params[:id])

        if employee.update(employee_params)
          render json: {
            data: employee_json(employee)
          }, status: :ok
        else
          render json: {
            errors: employee.errors.full_messages
          }, status: :unprocessable_entity
        end
      end

      def salary
          employee = Employee.find(params[:id])

          salary_record = nil

          ActiveRecord::Base.transaction do
            current_record = employee.salary_records
                                    .where(effective_to: nil)
                                    .lock
                                    .first

            effective_from = Date.parse(salary_params[:effective_from].to_s)

            if current_record && effective_from <= current_record.effective_from
              raise ActiveRecord::Rollback
            end

            current_record&.update!(
              effective_to: effective_from
            )

            salary_record = employee.salary_records.create!(
              annual_salary: salary_params[:annual_salary],
              currency: salary_params[:currency],
              effective_from: effective_from
            )
          end

          unless salary_record
            return render json: {
              errors: ["Effective date must be after the current salary's start date"]
            }, status: :unprocessable_entity
          end

          render json: {
            data: {
              id: salary_record.id,
              annual_salary: salary_record.annual_salary,
              currency: salary_record.currency,
              effective_from: salary_record.effective_from,
              effective_to: salary_record.effective_to
            }
          }, status: :created
      rescue ActiveRecord::RecordInvalid => e
        render json: { errors: e.record.errors.full_messages },
              status: :unprocessable_entity
      end

      private

      def apply_search(employees)
        return employees if params[:search].blank?

        search_term = "%#{Employee.sanitize_sql_like(params[:search].strip)}%"

        employees.where(
          "employees.first_name ILIKE :query OR " \
          "employees.last_name ILIKE :query OR " \
          "CONCAT(employees.first_name, ' ', employees.last_name) ILIKE :query OR " \
          "employees.email ILIKE :query OR " \
          "employees.employee_code ILIKE :query",
          query: search_term
        )
      end

      def apply_filters(employees)
        employees = employees.where(department_id: params[:department_id]) if params[:department_id].present?
        employees = employees.where(country_id: params[:country_id]) if params[:country_id].present?

        if params.key?(:active)
          active = ActiveModel::Type::Boolean.new.cast(params[:active])
          employees = employees.where(active: active) unless active.nil?
        end

        employees
      end

      def employee_json(employee)
        {
          id: employee.id,
          employee_code: employee.employee_code,
          first_name: employee.first_name,
          last_name: employee.last_name,
          email: employee.email,
          department_id: employee.department_id,
          department: employee.department.name,
          country_id: employee.country_id,
          country: employee.country.name,
          joining_date: employee.joining_date,
          active: employee.active
        }
      end

      def employee_params
        params.require(:employee).permit(
          :employee_code,
          :first_name,
          :last_name,
          :email,
          :department_id,
          :country_id,
          :joining_date,
          :active
        )
      end

      def salary_params
        params.require(:salary).permit(
          :annual_salary,
          :currency,
          :effective_from
        )
      end
    end
  end
end