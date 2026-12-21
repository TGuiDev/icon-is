# frozen_string_literal: true

require "test_helper"

class SetsTest < Minitest::Test
  def test_builtin_sets_registered_in_order
    assert_equal %i[lucide heroicons tabler], IconIs.sets.first(3)
  end

  def test_variants_and_defaults
    assert_equal %i[outline], IconIs.set(:lucide).variants
    assert_equal %i[outline solid mini micro], IconIs.set(:heroicons).variants
    assert_equal %i[outline filled], IconIs.set(:tabler).variants
    IconIs.sets.first(3).each { |s| assert_equal :outline, IconIs.set(s).default_variant }
  end

  def test_renders_from_each_set
    assert_includes IconIs.svg("heart", set: :lucide), "<svg"
    assert_includes IconIs.svg("home", set: :heroicons, variant: :micro), 'viewBox="0 0 16 16"'
    assert_includes IconIs.svg("bell", set: :tabler, variant: :filled), "<svg"
  end

  def test_counts
    assert_operator IconIs.icons(set: :lucide).size, :>, 1000
    assert_operator IconIs.icons(set: :tabler).size, :>, 5000
    assert_operator IconIs.icons(set: :heroicons, variant: :solid).size, :>, 300
  end

  def test_manifest_has_license_and_version
    IconIs.sets.first(3).each do |s|
      m = IconIs.set(s).manifest
      assert m["version"]
      assert m["license"]
      assert IconIs.set(s).path.join("LICENSE").exist?, "#{s} LICENSE missing"
    end
  end
end
