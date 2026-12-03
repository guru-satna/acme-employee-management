class User < ApplicationRecord
  has_secure_password

  ROLES = %w[hr_manager].freeze

  validates :email,
            presence: true,
            uniqueness: { case_sensitive: false },
            format: { with: URI::MailTo::EMAIL_REGEXP }

  validates :role, inclusion: { in: ROLES }
end