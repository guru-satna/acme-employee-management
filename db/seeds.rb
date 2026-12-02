
require "faker"

Faker::Config.random = Random.new(1234)

puts "Creating departments..."

department_names = [
  "Engineering",
  "Human Resources",
  "Finance",
  "Sales",
  "Marketing",
  "Operations",
  "Product",
  "Customer Support"
]

departments = department_names.map do |name|
  Department.find_or_create_by!(name: name)
end

puts "Creating countries..."

country_data = [
  { name: "India", code: "IN", currency: "INR" },
  { name: "United States", code: "US", currency: "USD" },
  { name: "United Kingdom", code: "GB", currency: "GBP" },
  { name: "Germany", code: "DE", currency: "EUR" },
  { name: "Canada", code: "CA", currency: "CAD" }
]

countries = country_data.map do |data|
  Country.find_or_create_by!(code: data[:code]) do |country|
    country.assign_attributes(data)
  end
end

puts "Creating HR user..."

User.find_or_create_by!(email: "hr@payscope.com") do |user|
  user.password = "Password123!"
  user.role = "hr_manager"
end

puts "Generating 10,000 employees..."

Faker::Config.random = Random.new(1234)

10.times do |batch|
  employee_rows = []
  salary_rows = []

  1_000.times do |index|
    employee_number = batch * 1_000 + index + 1

    employee_rows << {
      employee_code: "EMP#{employee_number.to_s.rjust(5, '0')}",
      first_name: Faker::Name.first_name,
      last_name: Faker::Name.last_name,
      email: "employee#{employee_number}@payscope.com",
      department_id: departments.sample.id,
      country_id: countries.sample.id,
      joining_date: rand(1..10).years.ago.to_date,
      active: rand < 0.9,
      created_at: Time.current,
      updated_at: Time.current
    }
  end

  Employee.insert_all!(employee_rows)

  employee_ids = Employee
    .where(employee_code: employee_rows.map { |row| row[:employee_code] })
    .pluck(:id)

  employee_ids.each do |employee_id|
    country_id = Employee.find(employee_id).country_id
    currency = countries.find { |country| country.id == country_id }.currency

    salary_rows << {
      employee_id: employee_id,
      annual_salary: rand(40_000..150_000),
      currency: currency,
      effective_from: Date.current,
      effective_to: nil,
      created_at: Time.current,
      updated_at: Time.current
    }
  end

  SalaryRecord.insert_all!(salary_rows)

  puts "Created batch #{batch + 1}/10"
end

puts "Seed completed!"
puts "Employees: #{Employee.count}"
puts "Salary records: #{SalaryRecord.count}"
