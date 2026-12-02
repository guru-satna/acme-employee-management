class SalaryRecord < ApplicationRecord
  belongs_to :employee

  validates :annual_salary,
            presence: true,
            numericality: { greater_than: 0 }

  validates :currency, presence: true
  validates :effective_from, presence: true

  validate :effective_to_must_be_after_effective_from

  private

  def effective_to_must_be_after_effective_from
    return if effective_to.nil? || effective_from.nil?
    return if effective_to > effective_from

    errors.add(:effective_to, "must be after the effective start date")
  end
end