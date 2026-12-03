module Api
  module V1
    class SessionsController < ApplicationController
      def create
        user = User.find_by(email: params[:email]&.downcase)

        if user&.authenticate(params[:password])
          render json: {
            token: user.signed_id(purpose: :auth, expires_in: 12.hours),
            user: {
              id: user.id,
              email: user.email,
              role: user.role
            }
          }
        else
          render json: { error: "Invalid email or password" },
                 status: :unauthorized
        end
      end
    end
  end
end