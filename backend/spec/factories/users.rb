FactoryBot.define do
  factory :user do
    sequence(:email) { |n| "hr#{n}@payscope.com" }
    password { "Password123!" }
    password_confirmation { "Password123!" }
    role { "hr_manager" }
  end
end