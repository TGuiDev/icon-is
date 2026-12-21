# frozen_string_literal: true

require "pathname"
require_relative "icon_is/version"
require_relative "icon_is/errors"
require_relative "icon_is/configuration"
require_relative "icon_is/icon_set"
require_relative "icon_is/registry"
require_relative "icon_is/renderer"

module IconIs
  ROOT = Pathname.new(File.expand_path("..", __dir__))

  class << self
    def config
      @config ||= Configuration.new
    end

    def configure
      yield config
    end

    def reset_config!
      @config = Configuration.new
    end
  end
end

require_relative "icon_is/sets"
require_relative "icon_is/railtie" if defined?(Rails::Railtie)
