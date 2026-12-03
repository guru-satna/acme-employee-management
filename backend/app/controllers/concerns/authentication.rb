module Authentication
  extend ActiveSupport::Concern

  included do
    before_action :authenticate_user!
  end

  private

  def authenticate_user!
    token = request.headers["Authorization"]&.remove(/^Bearer\s+/)

    @current_user = User.find_signed(token, purpose: :auth) if token.present?

    return if @current_user&.role == "hr_manager"

    render json: { error: "Unauthorized" }, status: :unauthorized
  end
end