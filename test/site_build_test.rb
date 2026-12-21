# frozen_string_literal: true

require "test_helper"
require "tmpdir"
require "json"
require_relative "../site/build"

class SiteBuildTest < Minitest::Test
  def test_exports_data_icons_and_licenses
    Dir.mktmpdir do |dir|
      SiteBuilder.new(out_dir: dir).build

      assert File.exist?(File.join(dir, "icons/lucide/outline/heart.svg"))
      assert File.exist?(File.join(dir, "icons/heroicons/micro/home.svg"))
      %w[lucide heroicons tabler thesvg].each do |set|
        assert File.exist?(File.join(dir, "icons/#{set}/LICENSE")), "#{set} LICENSE missing from site"
      end

      data = JSON.parse(File.read(File.join(dir, "data/icons.json"), encoding: "UTF-8"))
      expected = IconIs::BUILTIN_SETS.sum do |set, (variants, _)|
        variants.sum { |v| IconIs.icons(set: set, variant: v).size }
      end
      assert_equal expected, data["icons"].size
      assert_equal IconIs::VERSION, data["version"]
      lucide = data["sets"].find { |s| s["id"] == "lucide" }
      assert_equal({ "id" => "lucide", "label" => "Lucide", "kind" => "icons", "version" => "1.94.0", "license" => "ISC",
                     "homepage" => "https://lucide.dev", "variants" => ["outline"], "default_variant" => "outline" },
                   lucide)
      thesvg = data["sets"].find { |s| s["id"] == "thesvg" }
      assert_equal "brands", thesvg["kind"]
      assert_equal "GitHub", thesvg.fetch("meta").fetch("github")[0]
      assert File.exist?(File.join(dir, "icons/thesvg/meta.json"))
      assert File.exist?(File.join(dir, "icons/thesvg/color/github.svg"))
      heart = data["icons"].find { |i| i[0] == "heart" && i[1] == "lucide" }
      assert_equal "outline", heart[2]
      assert_kind_of Array, heart[3]

      examples = JSON.parse(File.read(File.join(dir, "data/examples.json"), encoding: "UTF-8"))
      assert_includes examples.fetch("basic-default").fetch("html"), "<svg"

      refute File.exist?(File.join(dir, "index.html")), "HTML is built by Vite, not by SiteBuilder"
    end
  end

  def test_rebuild_removes_stale_icons
    Dir.mktmpdir do |dir|
      stale = File.join(dir, "icons/lucide/outline/removed-icon.svg")
      FileUtils.mkdir_p(File.dirname(stale))
      File.write(stale, "<svg/>")
      SiteBuilder.new(out_dir: dir).build
      refute File.exist?(stale)
    end
  end
end
