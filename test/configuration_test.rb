# frozen_string_literal: true

require "test_helper"

class ConfigurationTest < Minitest::Test
  def teardown
    IconIs.reset_config!
  end

  def test_defaults
    c = IconIs.config
    assert_equal :lucide, c.default_set
    assert_equal 24, c.default_size
    assert_nil c.default_class
    assert_equal :raise, c.on_missing
  end

  def test_configure_changes_values
    IconIs.configure do |c|
      c.default_set = :tabler
      c.default_size = 16
      c.default_class = "icon"
      c.on_missing = :warn
    end
    assert_equal :tabler, IconIs.config.default_set
    assert_equal 16, IconIs.config.default_size
    assert_equal "icon", IconIs.config.default_class
    assert_equal :warn, IconIs.config.on_missing
  end

  def test_reset_restores_defaults
    IconIs.configure { |c| c.default_size = 99 }
    IconIs.reset_config!
    assert_equal 24, IconIs.config.default_size
  end

  def test_invalid_on_missing
    assert_raises(ArgumentError) { IconIs.config.on_missing = :foo }
  end

  def test_errors_hierarchy
    [IconIs::IconNotFound, IconIs::UnknownSet, IconIs::UnknownVariant].each do |k|
      assert_operator k, :<, IconIs::Error
    end
    assert_operator IconIs::Error, :<, StandardError
  end
end
