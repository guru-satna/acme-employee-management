FactoryBot.define do
  factory :salary_record do
    association :employee
    annual_salary { 120_000 }
    currency { "INR" }
    effective_from { Date.current }
    effective_to { nil }
  end
end