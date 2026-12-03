require "rails_helper"

RSpec.describe "API V1 Sessions", type: :request do
  describe "POST /api/v1/login" do
    let!(:user) do
      create(:user, email: "hr@payscope.com", password: "Password123!")
    end

    it "returns an authentication token for valid credentials" do
      post "/api/v1/login", params: {
        email: "hr@payscope.com",
        password: "Password123!"
      }

      expect(response).to have_http_status(:ok)

      json = JSON.parse(response.body)
      expect(json["token"]).to be_present
      expect(json["user"]["email"]).to eq("hr@payscope.com")
    end

    it "rejects invalid credentials" do
      post "/api/v1/login", params: {
        email: "hr@payscope.com",
        password: "wrong-password"
      }

      expect(response).to have_http_status(:unauthorized)
    end
  end
end