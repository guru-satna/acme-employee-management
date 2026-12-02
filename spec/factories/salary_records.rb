FactoryBot.define do
  factory :salary_record do
    employee { nil }
    annual_salary { "9.99" }
    currency { "MyString" }
    effective_from { "2026-12-02" }
    effective_to { "2026-12-02" }
  end
end
