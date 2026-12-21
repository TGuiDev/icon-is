# frozen_string_literal: true

# Exports the data the site needs (icons.json, the SVGs and the set licenses)
# from the icons bundled with the gem. The pages themselves are built by Vite
# (see site/package.json); `rake site:build` runs both steps.

require "fileutils"
require "json"
require_relative "../lib/icon_is"
require_relative "examples"

class SiteBuilder
  PUBLIC = File.expand_path("public", __dir__)

  def initialize(out_dir: PUBLIC)
    @out = out_dir
  end

  def build
    FileUtils.rm_rf([File.join(@out, "icons"), File.join(@out, "data")])
    copy_icons
    FileUtils.mkdir_p(File.join(@out, "data"))
    File.write(File.join(@out, "data", "icons.json"), JSON.generate(build_data), encoding: "UTF-8")
    examples = ExampleRenderer.new(File.expand_path("examples.yml", __dir__)).render_all
    File.write(File.join(@out, "data", "examples.json"), JSON.generate(examples), encoding: "UTF-8")
    @out
  end

  private

  def sets
    IconIs::BUILTIN_SETS.keys.map { |name| IconIs.set(name) }
  end

  def copy_icons
    sets.each do |set|
      set.variants.each do |variant|
        dest = File.join(@out, "icons", set.name.to_s, variant.to_s)
        FileUtils.mkdir_p(dest)
        FileUtils.cp(Dir[set.path.join(variant.to_s, "*.svg").to_s], dest)
      end
      %w[LICENSE meta.json].each do |file|
        source = set.path.join(file)
        FileUtils.cp(source.to_s, File.join(@out, "icons", set.name.to_s, file)) if source.exist?
      end
    end
  end

  def build_data
    icons = []
    set_info = sets.map do |set|
      m = set.manifest
      tags = set.tags
      set.variants.each do |variant|
        set.icons(variant).each { |name| icons << [name, set.name.to_s, variant.to_s, tags.fetch(name, [])] }
      end
      meta = set.path.join("meta.json")
      {
        "id" => set.name.to_s, "label" => m.fetch("label"), "kind" => m.fetch("kind", "icons"),
        "version" => m.fetch("version"), "license" => m.fetch("license"), "homepage" => m["homepage"],
        "variants" => set.variants.map(&:to_s), "default_variant" => set.default_variant.to_s,
        "meta" => (JSON.parse(meta.read(encoding: "UTF-8")) if meta.exist?)
      }.compact
    end
    { "version" => IconIs::VERSION, "sets" => set_info, "icons" => icons }
  end
end

if $PROGRAM_NAME == __FILE__
  out = SiteBuilder.new(out_dir: ARGV[0] || SiteBuilder::PUBLIC).build
  puts "Dados do site gerados em #{out}"
end
