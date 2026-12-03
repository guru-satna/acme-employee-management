FactoryBot.define do
  factory :employee do
    sequence(:employee_code) { |n| "EMP#{n}" }
    first_name { "Ankit" }
    last_name { "Developer" }
    sequence(:email) { |n| "employee#{n}@example.com" }
    joining_date { Date.current }
    active { true }

    association :department
    association :country
  end
end