require "rails_helper"

RSpec.describe SalaryRecord, type: :model do
  subject(:salary_record) { build(:salary_record) }

  describe "associations" do
    it "belongs to an employee" do
      salary_record.employee = nil

      expect(salary_record).not_to be_valid
    end
  end

  describe "validations" do
    it "requires an annual salary" do
      salary_record.annual_salary = nil

      expect(salary_record).not_to be_valid
    end

    it "requires a positive annual salary" do
      salary_record.annual_salary = 0

      expect(salary_record).not_to be_valid
    end

    it "requires a currency" do
      salary_record.currency = nil

      expect(salary_record).not_to be_valid
    end

    it "requires an effective start date" do
      salary_record.effective_from = nil

      expect(salary_record).not_to be_valid
    end

    it "requires the end date to be after the start date" do
      salary_record.effective_to = salary_record.effective_from

      expect(salary_record).not_to be_valid
    end

    it "allows an open-ended salary record" do
      salary_record.effective_to = nil

      expect(salary_record).to be_valid
    end
  end
end