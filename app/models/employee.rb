class Employee < ApplicationRecord
  belongs_to :department
  belongs_to :country

  has_many :salary_records, dependent: :restrict_with_error

  validates :employee_code, presence: true,
                            uniqueness: { case_sensitive: false }

  validates :email, presence: true,
                    uniqueness: { case_sensitive: false },
                    format: { with: URI::MailTo::EMAIL_REGEXP }
end