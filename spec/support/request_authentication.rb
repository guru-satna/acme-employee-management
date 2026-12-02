module RequestAuthentication
  def auth_headers
    user = create(:user)

    token = user.signed_id(
      purpose: :auth,
      expires_in: 12.hours
    )

    {
      "Authorization" => "Bearer #{token}"
    }
  end
end