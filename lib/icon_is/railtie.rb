# frozen_string_literal: true

require_relative "helper"

module IconIs
  class Railtie < ::Rails::Railtie
    initializer "icon_is.helper" do
      ActiveSupport.on_load(:action_view) { include IconIs::Helper }
    end

    # Runs after the app's initializers so an explicit setting wins.
    config.after_initialize do
      IconIs.config.on_missing = :warn if ::Rails.env.production? && !IconIs.config.on_missing_set?
    end
  end
end
