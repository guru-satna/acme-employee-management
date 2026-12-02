
require "spec_helper"
require "simplecov"

SimpleCov.start "rails" do
  skip "/spec/"
end

ENV["RAILS_ENV"] ||= "test"

require_relative "../config/environment"

abort("The Rails environment is running in production mode!") if Rails.env.production?

require "rspec/rails"

# Load support files
Dir[Rails.root.join("spec/support/**/*.rb")].sort.each do |file|
  require file
end

begin
  ActiveRecord::Migration.maintain_test_schema!
rescue ActiveRecord::PendingMigrationError => e
  abort e.to_s.strip
end

RSpec.configure do |config|
  # FactoryBot shorthand
  config.include FactoryBot::Syntax::Methods

  config.include RequestAuthentication, type: :request

  # Use transactional fixtures
  config.use_transactional_fixtures = true

  # Infer spec type from directory
  config.infer_spec_type_from_file_location!

  # Filter Rails framework backtraces
  config.filter_rails_from_backtrace!

  # Randomize test execution order
  config.order = :random

  # Seed for reproducible random test order
  Kernel.srand config.seed
end
