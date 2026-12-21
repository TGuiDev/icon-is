# frozen_string_literal: true

require "test_helper"
require "open3"
require "rbconfig"

class RailtieTest < Minitest::Test
  SCRIPT = <<~'RUBY'
    require "rails"
    require "action_controller/railtie"
    require "icon_is"
    class App < Rails::Application
      config.eager_load = false
      config.logger = Logger.new(nil)
      config.secret_key_base = "x" * 64
      config.before_initialize { IconIs.config.on_missing = :raise } if ENV["EXPLICIT"]
    end
    App.initialize!
    puts IconIs.config.on_missing
    puts ActionView::Base.include?(IconIs::Helper)
  RUBY

  def run_app(env)
    out, status = Open3.capture2e(env, RbConfig.ruby, "-I", File.expand_path("../lib", __dir__), "-e", SCRIPT)
    assert status.success?, out
    out.lines.map(&:strip)
  end

  def test_production_defaults_to_warn_and_includes_helper
    assert_equal %w[warn true], run_app("RAILS_ENV" => "production")
  end

  def test_development_keeps_raise
    assert_equal %w[raise true], run_app("RAILS_ENV" => "development")
  end

  def test_explicit_setting_wins_in_production
    assert_equal %w[raise true], run_app("RAILS_ENV" => "production", "EXPLICIT" => "1")
  end
end
