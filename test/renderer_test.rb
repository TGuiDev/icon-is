# frozen_string_literal: true

require "test_helper"

class RendererTest < Minitest::Test
  def setup
    IconIs.register_set(:demo, path: File.join(FIXTURE_ICONS, "demo"),
                               variants: %i[outline solid], default_variant: :outline)
    IconIs.configure { |c| c.default_set = :demo }
    IconIs::Renderer.clear_cache!
  end

  def teardown
    IconIs.reset_config!
  end

  def test_basic_svg
    svg = IconIs.svg("heart")
    assert svg.start_with?("<svg ")
    assert svg.end_with?("</svg>")
    assert_includes svg, 'width="24" height="24"'
    assert_includes svg, 'aria-hidden="true"'
    assert_includes svg, 'viewBox="0 0 24 24"'
    assert_includes svg, '<path d="M1 1h2"/>'
  end

  def test_variant
    assert_includes IconIs.svg("heart", variant: :solid), "M2 2h4"
  end

  def test_sizes
    assert_includes IconIs.svg("heart", size: 16), 'width="16" height="16"'
    assert_includes IconIs.svg("heart", size: "1.5em"), 'width="1.5em" height="1.5em"'
    IconIs.config.default_size = 20
    assert_includes IconIs.svg("heart"), 'width="20" height="20"'
  end

  def test_classes
    refute_includes IconIs.svg("heart"), "class="
    assert_includes IconIs.svg("heart", class: "a"), 'class="a"'
    IconIs.config.default_class = "icon"
    assert_includes IconIs.svg("heart", class: "a"), 'class="icon a"'
    assert_includes IconIs.svg("heart"), 'class="icon"'
  end

  def test_class_accepts_arrays_and_hashes
    assert_includes IconIs.svg("heart", class: ["btn", nil, ["big"]]), 'class="btn big"'
    assert_includes IconIs.svg("heart", class: { "on" => true, "off" => false }), 'class="on"'
    refute_includes IconIs.svg("heart", class: [nil, ""]), "class="
  end

  def test_data_aria_and_underscores
    svg = IconIs.svg("heart", data: { action: "close", turbo_frame: "x" }, stroke_width: 1.5)
    assert_includes svg, 'data-action="close"'
    assert_includes svg, 'data-turbo-frame="x"'
    assert_includes svg, 'stroke-width="1.5"'
    refute_includes svg, 'stroke-width="2"'
  end

  def test_boolean_and_nil_attrs
    svg = IconIs.svg("heart", focusable: false, hidden: true, id: nil)
    refute_includes svg, "focusable"
    refute_includes svg, "id="
    assert_includes svg, 'hidden="hidden"'
  end

  def test_title_makes_it_accessible
    svg = IconIs.svg("heart", title: "<b>")
    assert_includes svg, 'role="img"'
    assert_match %r{\A<svg [^>]*><title>&lt;b&gt;</title><path}, svg
    refute_includes svg, "aria-hidden"
  end

  def test_aria_label_skips_aria_hidden
    refute_includes IconIs.svg("heart", aria_label: "Like"), "aria-hidden"
    svg = IconIs.svg("heart", aria: { label: "Like" })
    assert_includes svg, 'aria-label="Like"'
    refute_includes svg, "aria-hidden"
  end

  def test_attribute_values_are_escaped
    svg = IconIs.svg("heart", class: '"><script>alert(1)</script>', "data-x" => "'&")
    refute_includes svg, "<script>"
    assert_includes svg, "&quot;&gt;&lt;script&gt;"
    assert_includes svg, 'data-x="&#39;&amp;"'
  end

  def test_unsafe_attribute_names_are_rejected
    assert_raises(ArgumentError) { IconIs.svg("heart", 'onload="x" a' => "1") }
  end

  def test_missing_icon_raises
    assert_raises(IconIs::IconNotFound) { IconIs.svg("nope") }
  end

  def test_concurrent_rendering_is_consistent
    expected = IconIs.svg("arrow-right", size: 18)
    IconIs::Renderer.clear_cache!
    results = Array.new(20) do
      Thread.new { Array.new(50) { IconIs.svg("arrow-right", size: 18) } }
    end.flat_map(&:value)
    assert_equal [expected], results.uniq
  end
end
