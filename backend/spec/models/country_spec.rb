
require "rails_helper"

RSpec.describe Country, type: :model do
  subject(:country) { build(:country) }

  describe "validations" do
    it "requires a name" do
      country.name = nil
      expect(country).not_to be_valid
    end

    it "requires a country code" do
      country.code = nil
      expect(country).not_to be_valid
    end

    it "requires a currency" do
      country.currency = nil
      expect(country).not_to be_valid
    end

    it "requires a unique country code" do
      create(:country, code: "IN")
      country.code = "IN"

      expect(country).not_to be_valid
    end
  end
end
