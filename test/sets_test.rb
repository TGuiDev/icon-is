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

  def test_brand_set
    set = IconIs.set(:thesvg)
    assert_equal %i[color mono light dark], set.variants
    assert_equal :color, set.default_variant
    assert_equal "brands", set.manifest["kind"]
    assert_operator IconIs.icons(set: :thesvg).size, :>, 5000
    assert_includes IconIs.svg("github", set: :thesvg, variant: :mono), 'fill="currentColor"'
    meta = JSON.parse(set.path.join("meta.json").read(encoding: "UTF-8"))
    assert_equal "GitHub", meta.fetch("github")[0]
  end

  def test_brand_svgs_are_safe_and_ids_are_unique_per_icon
    dir = IconIs.set(:thesvg).path
    Dir[dir.join("*/*.svg").to_s].each do |file|
      svg = File.read(file, encoding: "UTF-8")
      refute_match(/<(script|style|image|foreignObject)|\son\w+=|javascript:|href="(?!#)/i, svg, file)
      variant, name = file.split("/").last(2)
      svg.scan(/\sid="([^"]+)"/).flatten.each do |id|
        assert id.start_with?("thesvg-#{variant}-#{name.delete_suffix('.svg')}-"), "#{file}: id #{id}"
      end
    end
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
