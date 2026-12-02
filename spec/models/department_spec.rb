
require "rails_helper"

RSpec.describe Department, type: :model do
  subject(:department) { build(:department) }

  describe "validations" do
    it "requires a name" do
      department.name = nil
      expect(department).not_to be_valid
    end

    it "requires a unique name" do
      create(:department, name: "Engineering")
      department.name = "Engineering"

      expect(department).not_to be_valid
    end
  end
end
