# frozen_string_literal: true

require "test_helper"
require "open3"
require "rbconfig"

class LoadTest < Minitest::Test
  # Ruby 3.5/4.0 dropped the cgi library (only cgi/escape remains).
  def test_does_not_load_full_cgi_library
    script = 'require "icon_is"; IconIs.svg("heart"); puts $LOADED_FEATURES.grep(%r{/cgi\.rb\z}).size'
    out, status = Open3.capture2e(RbConfig.ruby, "-I", File.expand_path("../lib", __dir__), "-e", script)
    assert status.success?, out
    assert_equal "0", out.strip.lines.last.strip
  end
end
