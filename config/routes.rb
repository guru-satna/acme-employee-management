Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :employees, only: [:index, :show, :create, :update] do
        post :salary, on: :member
      end
      post "login", to: "sessions#create"
      get "dashboard", to: "dashboard#show"
    end
  end
end