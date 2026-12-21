# frozen_string_literal: true

require "test_helper"
require "action_view"
require "icon_is/helper"

class HelperTest < Minitest::Test
  def setup
    IconIs.register_set(:demo, path: File.join(FIXTURE_ICONS, "demo"),
                               variants: %i[outline solid], default_variant: :outline)
    IconIs.configure { |c| c.default_set = :demo }
    @view = ActionView::Base.empty
    @view.extend(IconIs::Helper)
  end

  def teardown
    IconIs.reset_config!
  end

  def test_returns_html_safe_svg
    out = @view.icon("heart", size: 16, class: "x")
    assert out.html_safe?
    assert_includes out, "<svg "
    assert_includes out, 'class="x"'
  end

  def test_raises_when_missing_by_default
    assert_raises(IconIs::IconNotFound) { @view.icon("nope") }
  end

  def test_warn_mode_returns_comment
    IconIs.config.on_missing = :warn
    out = nil
    _, err = capture_io { out = @view.icon("hart") }
    assert out.html_safe?
    assert_equal %(<!-- icon_is: Icon "hart" not found in demo/outline. Did you mean "heart"? -->), out
    assert_includes err, "icon_is"
  end

  def test_warn_mode_handles_unknown_set_and_variant
    IconIs.config.on_missing = :warn
    capture_io do
      assert_includes @view.icon("heart", set: :nope), "Unknown icon set"
      assert_includes @view.icon("heart", variant: :filled), "Unknown variant"
    end
  end

  def test_comment_cannot_be_broken_out_of
    IconIs.config.on_missing = :warn
    out = nil
    capture_io { out = @view.icon("--> <script>") }
    refute_includes out, "<script>"
    assert_equal 1, out.scan("-->").size
  end
end
