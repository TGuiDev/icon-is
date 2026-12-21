# frozen_string_literal: true

require "test_helper"
require "tmpdir"
require "stringio"
require "zlib"
require "rubygems/package"
require_relative "../tools/icon_sync"

class IconSyncTest < Minitest::Test
  LUCIDE_HEART = <<~SVG
    <!-- @license lucide-static v1.94.0 - ISC -->
    <svg
      class="lucide lucide-heart"
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676" />
    </svg>
  SVG

  def test_normalize_lucide
    assert_equal '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" ' \
                 'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' \
                 '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676"/></svg>',
                 IconSync.normalize_svg(LUCIDE_HEART)
  end

  def test_normalize_heroicons_drops_aria_and_data_slot
    src = %(<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" data-slot="icon">\n  <path d="M1 1"/>\n  <path fill-rule="evenodd" d="M2 2"/>\n</svg>\n)
    assert_equal '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">' \
                 '<path d="M1 1"/><path fill-rule="evenodd" d="M2 2"/></svg>',
                 IconSync.normalize_svg(src)
  end

  def test_run_writes_icons_manifest_and_license
    Dir.mktmpdir do |dir|
      config = File.join(dir, "icons.yml")
      File.write(config, <<~YAML)
        lucide:
          label: Lucide
          package: lucide-static
          version: 9.9.9
          license: ISC
          default_variant: outline
          variants: { outline: icons }
          tags: { file: tags.json, format: lucide }
      YAML
      tgz = build_tgz(
        "package/icons/heart.svg" => LUCIDE_HEART,
        "package/icons/star.svg" => LUCIDE_HEART.sub("lucide-heart", "lucide-star"),
        "package/icons/notes.txt" => "ignore me",
        "package/tags.json" => '{"heart":["love"],"star":["favorite"]}',
        "package/LICENSE" => "ISC License text",
        "package/empty.txt" => ""
      )
      calls = []
      fetcher = ->(pkg, ver) { calls << [pkg, ver]; tgz }
      out = File.join(dir, "icons")
      FileUtils.mkdir_p(File.join(out, "lucide", "outline"))
      File.write(File.join(out, "lucide", "outline", "old.svg"), "<svg></svg>")
      File.write(File.join(out, "lucide", "manifest.json"), '{"variants":{"outline":["old","heart"]}}')

      result = IconSync.new(config_path: config, out_dir: out, fetcher: fetcher).run

      assert_equal [["lucide-static", "9.9.9"]], calls
      assert_equal({ "lucide" => { added: 1, removed: 1, total: 2 } }, result)
      assert File.exist?(File.join(out, "lucide/outline/heart.svg"))
      refute File.exist?(File.join(out, "lucide/outline/old.svg"))
      assert_equal "ISC License text", File.read(File.join(out, "lucide/LICENSE"))
      assert_equal IconSync.normalize_svg(LUCIDE_HEART), File.read(File.join(out, "lucide/outline/heart.svg"))
      manifest = JSON.parse(File.read(File.join(out, "lucide/manifest.json")))
      assert_equal "lucide", manifest["set"]
      assert_equal "Lucide", manifest["label"]
      assert_equal "9.9.9", manifest["version"]
      assert_equal "ISC", manifest["license"]
      assert_equal "outline", manifest["default_variant"]
      assert_equal({ "outline" => %w[heart star] }, manifest["variants"])
      assert_equal({ "heart" => ["love"], "star" => ["favorite"] }, manifest["tags"])
    end
  end

  def test_normalize_rejects_unsafe_content
    base = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">%s</svg>'
    [
      "<script>alert(1)</script>",
      '<path d="M1 1" onclick="alert(1)"/>',
      '<foreignObject><div/></foreignObject>',
      '<a href="javascript:alert(1)"><path d="M1 1"/></a>',
      '<path d="M1 1" style="fill:red"/>',
      '<use href="#x"/>'
    ].each do |inner|
      assert_raises(IconSync::UnsafeSvg, inner) { IconSync.normalize_svg(format(base, inner)) }
    end
    assert_raises(IconSync::UnsafeSvg) { IconSync.normalize_svg('<svg onload="x()"><path d="M1 1"/></svg>') }
  end

  def test_normalize_accepts_common_shapes
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g><circle cx="1" cy="1" r="1"/>' \
          '<rect x="1" y="1" width="2" height="2" rx="1"/><polyline points="1 2"/><line x1="1" y1="1" x2="2" y2="2"/></g></svg>'
    assert_equal svg, IconSync.normalize_svg(svg)
  end

  def test_tabler_tags_format
    tags = IconSync.extract_tags('{"a-b":{"name":"a-b","tags":["x","y"]}}', "tabler")
    assert_equal({ "a-b" => %w[x y] }, tags)
  end

  private

  def build_tgz(files)
    io = StringIO.new("".b)
    Zlib::GzipWriter.wrap(io) do |gz|
      Gem::Package::TarWriter.new(gz) do |tar|
        files.each { |path, content| tar.add_file_simple(path, 0o644, content.bytesize) { |f| f.write(content) } }
      end
    end
    io.string
  end
end
