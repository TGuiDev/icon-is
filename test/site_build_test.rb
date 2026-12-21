# frozen_string_literal: true

require "test_helper"
require "tmpdir"
require "json"
require_relative "../site/build"

class SiteBuildTest < Minitest::Test
  def test_build_outputs_pages_data_and_icons
    Dir.mktmpdir do |dir|
      SiteBuilder.new(out_dir: dir).build

      %w[index.html docs.html assets/app.css assets/app.js assets/favicon.svg data/icons.json].each do |f|
        assert File.exist?(File.join(dir, f)), "#{f} missing"
      end
      assert File.exist?(File.join(dir, "icons/lucide/outline/heart.svg"))
      assert File.exist?(File.join(dir, "icons/heroicons/micro/home.svg"))
      %w[lucide heroicons tabler].each do |set|
        assert File.exist?(File.join(dir, "icons/#{set}/LICENSE")), "#{set} LICENSE missing from site"
      end
      %w[index.html docs.html].each do |page|
        html = File.read(File.join(dir, page), encoding: "UTF-8")
        assert_includes html, 'href="icons/lucide/LICENSE"', "#{page} must link the licenses"
      end

      data = JSON.parse(File.read(File.join(dir, "data/icons.json"), encoding: "UTF-8"))
      expected = IconIs::BUILTIN_SETS.sum do |set, variants|
        variants.sum { |v| IconIs.icons(set: set, variant: v).size }
      end
      assert_equal expected, data["icons"].size
      assert_equal IconIs::VERSION, data["version"]
      lucide = data["sets"].find { |s| s["id"] == "lucide" }
      assert_equal({ "id" => "lucide", "label" => "Lucide", "version" => "1.94.0", "license" => "ISC",
                     "homepage" => "https://lucide.dev", "variants" => ["outline"], "default_variant" => "outline" },
                   lucide)
      heart = data["icons"].find { |i| i[0] == "heart" && i[1] == "lucide" }
      assert_equal "outline", heart[2]
      assert_kind_of Array, heart[3]

      %w[index.html docs.html].each do |page|
        html = File.read(File.join(dir, page), encoding: "UTF-8")
        refute_includes html, "{{", "#{page} has unreplaced placeholders"
        assert_includes html, IconIs::VERSION
        assert_includes html, 'lang="pt-BR"'
      end
    end
  end
end
