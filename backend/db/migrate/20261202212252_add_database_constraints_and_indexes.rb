class AddDatabaseConstraintsAndIndexes < ActiveRecord::Migration[8.0]
  def change
    # Required fields
    change_column_null :departments, :name, false

    change_column_null :countries, :name, false
    change_column_null :countries, :code, false
    change_column_null :countries, :currency, false

    change_column_null :employees, :employee_code, false
    change_column_null :employees, :email, false

    change_column_null :salary_records, :annual_salary, false
    change_column_null :salary_records, :currency, false
    change_column_null :salary_records, :effective_from, false

    change_column_null :users, :email, false
    change_column_null :users, :role, false

    # Employee defaults
    change_column_default :employees, :active, from: nil, to: true
    change_column_null :employees, :active, false

    change_column_default :users, :role, from: nil, to: "hr_manager"

    # Case-insensitive unique indexes
    add_index :departments, "LOWER(name)",
              unique: true, name: "idx_departments_unique_name_ci"

    add_index :countries, "LOWER(code)",
              unique: true, name: "idx_countries_unique_code_ci"

    add_index :employees, "LOWER(employee_code)",
              unique: true, name: "idx_employees_unique_code_ci"

    add_index :employees, "LOWER(email)",
              unique: true, name: "idx_employees_unique_email_ci"

    add_index :users, "LOWER(email)",
              unique: true, name: "idx_users_unique_email_ci"

    # Salary history lookup
    add_index :salary_records, [:employee_id, :effective_from],
              name: "idx_salary_records_employee_effective_from"

    # Audit history lookup
    add_index :audit_logs, [:auditable_type, :auditable_id],
              name: "idx_audit_logs_auditable"

    # Salary integrity constraints
    add_check_constraint :salary_records,
                         "annual_salary > 0",
                         name: "salary_records_positive_salary"

    add_check_constraint :salary_records,
                         "effective_to IS NULL OR effective_to > effective_from",
                         name: "salary_records_valid_effective_dates"
  end
end