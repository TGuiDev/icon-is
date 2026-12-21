# frozen_string_literal: true

require "test_helper"

class IconSetTest < Minitest::Test
  def setup
    @set = IconIs.register_set(:demo, path: File.join(FIXTURE_ICONS, "demo"),
                                      variants: %i[outline solid], default_variant: :outline)
  end

  def test_icons_sorted
    assert_equal %w[arrow-right heart], @set.icons
    assert_equal %w[heart], @set.icons(:solid)
  end

  def test_exists
    assert @set.exists?("heart")
    assert @set.exists?(:heart, :solid)
    refute @set.exists?("arrow-right", :solid)
    refute @set.exists?("../manifest")
  end

  def test_read_normalizes_name
    assert_includes @set.read(:arrow_right), "M5 12h14"
    assert_includes @set.read("Heart", :solid), "M2 2h4"
  end

  def test_not_found_suggests
    err = assert_raises(IconIs::IconNotFound) { @set.read("hart") }
    assert_equal 'Icon "hart" not found in demo/outline. Did you mean "heart"?', err.message
  end

  def test_not_found_without_suggestion
    err = assert_raises(IconIs::IconNotFound) { @set.read("zzzzzzzz") }
    assert_equal 'Icon "zzzzzzzz" not found in demo/outline.', err.message
  end

  def test_path_traversal_is_not_found
    assert_raises(IconIs::IconNotFound) { @set.read("../../etc/passwd") }
    assert_raises(IconIs::IconNotFound) { @set.read("a/b") }
    assert_raises(IconIs::IconNotFound) { @set.read("../manifest") }
  end

  def test_unknown_variant
    err = assert_raises(IconIs::UnknownVariant) { @set.read("heart", :filled) }
    assert_equal "Unknown variant :filled for demo. Available: :outline, :solid", err.message
  end

  def test_unknown_set
    err = assert_raises(IconIs::UnknownSet) { IconIs.set(:nope) }
    assert_match(/Unknown icon set :nope\. Available: .*:demo/, err.message)
  end

  def test_tags_and_manifest
    assert_equal %w[love like], @set.tags["heart"]
    assert_equal "1.0.0", @set.manifest["version"]
  end

  def test_reads_utf8_manifest_regardless_of_locale
    old = Encoding.default_external
    Encoding.default_external = Encoding::US_ASCII
    set = IconIs::IconSet.new(name: :demo2, path: File.join(FIXTURE_ICONS, "demo"),
                              variants: %i[outline], default_variant: :outline)
    assert_equal ["próximo"], set.tags["arrow-right"]
    assert_includes set.read("heart"), "<svg"
  ensure
    Encoding.default_external = old
  end

  def test_module_helpers
    assert_includes IconIs.sets, :demo
    assert_same @set, IconIs.set(:demo)
    assert_equal %w[heart], IconIs.icons(set: :demo, variant: :solid)
    assert IconIs.exists?(:arrow_right, set: :demo)
    refute IconIs.exists?("nope", set: :demo)
    refute IconIs.exists?("heart", set: :nope)
    assert_equal "arrow-right", IconIs.normalize_name(:Arrow_Right)
  end
end
