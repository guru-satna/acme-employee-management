
require "rails_helper"

RSpec.describe Employee, type: :model do
  subject(:employee) { build(:employee) }

  describe "validations" do
    it "requires an employee code" do
      employee.employee_code = nil
      expect(employee).not_to be_valid
    end

    it "requires a unique employee code" do
      create(:employee, employee_code: "EMP001")
      employee.employee_code = "EMP001"

      expect(employee).not_to be_valid
    end

    it "requires an email" do
      employee.email = nil
      expect(employee).not_to be_valid
    end

    it "requires a valid email format" do
      employee.email = "invalid-email"
      expect(employee).not_to be_valid
    end

    it "requires a department" do
      employee.department = nil
      expect(employee).not_to be_valid
    end

    it "requires a country" do
      employee.country = nil
      expect(employee).not_to be_valid
    end
  end
end
