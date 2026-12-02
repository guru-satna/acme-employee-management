require "rails_helper"

RSpec.describe User, type: :model do
  subject(:user) { build(:user) }

  describe "validations" do
    it "requires an email" do
      user.email = nil

      expect(user).not_to be_valid
    end

    it "requires a valid email format" do
      user.email = "invalid-email"

      expect(user).not_to be_valid
    end

    it "requires a unique email" do
      create(:user, email: "hr@example.com")
      user.email = "hr@example.com"

      expect(user).not_to be_valid
    end

    it "requires a valid role" do
      user.role = "employee"

      expect(user).not_to be_valid
    end
  end

  describe "authentication" do
    it "authenticates with the correct password" do
      user.save!

      expect(user.authenticate("Password123!")).to eq(user)
    end

    it "rejects an incorrect password" do
      user.save!

      expect(user.authenticate("wrong-password")).to be false
    end
  end
end