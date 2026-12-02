FactoryBot.define do
  factory :audit_log do
    user { nil }
    auditable_type { "MyString" }
    auditable_id { "" }
    action { "MyString" }
    changes_data { "" }
  end
end
