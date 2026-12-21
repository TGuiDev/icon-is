# frozen_string_literal: true

# Builds the static site into an output directory from the icons bundled with the gem.

require "cgi/escape"
require "fileutils"
require "json"
require_relative "../lib/icon_is"

class SiteBuilder
  SRC = File.expand_path("src", __dir__)

  def initialize(out_dir:)
    @out = out_dir
  end

  def build
    FileUtils.mkdir_p(@out)
    FileUtils.cp_r(File.join(SRC, "assets"), @out)
    copy_icons
    data = build_data
    FileUtils.mkdir_p(File.join(@out, "data"))
    File.write(File.join(@out, "data", "icons.json"), JSON.generate(data), encoding: "UTF-8")

    vars = {
      "VERSION" => IconIs::VERSION,
      "COUNT" => format_number(data["icons"].size),
      "SETS_TABLE" => sets_table(data)
    }
    %w[index.html docs.html].each do |page|
      html = File.read(File.join(SRC, page), encoding: "UTF-8")
      html = html.gsub(/\{\{(\w+)\}\}/) { vars.fetch(Regexp.last_match(1)) }
      File.write(File.join(@out, page), html, encoding: "UTF-8")
    end
    File.write(File.join(@out, ".nojekyll"), "")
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
      FileUtils.cp(set.path.join("LICENSE").to_s, File.join(@out, "icons", set.name.to_s, "LICENSE"))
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
      {
        "id" => set.name.to_s, "label" => m.fetch("label"), "version" => m.fetch("version"),
        "license" => m.fetch("license"), "homepage" => m["homepage"],
        "variants" => set.variants.map(&:to_s), "default_variant" => set.default_variant.to_s
      }
    end
    { "version" => IconIs::VERSION, "sets" => set_info, "icons" => icons }
  end

  def sets_table(data)
    counts = data["icons"].group_by { |i| i[1] }.transform_values(&:size)
    rows = data["sets"].map do |s|
      variants = s["variants"].map { |v| "<code>:#{v}</code>" }.join(" ")
      <<~HTML.strip
        <tr><td><a href="#{CGI.escapeHTML(s['homepage'].to_s)}">#{CGI.escapeHTML(s['label'])}</a></td><td><code>:#{s['id']}</code></td><td>#{variants}</td><td>#{format_number(counts[s['id']])}</td><td>#{s['version']}</td><td><a href="icons/#{s['id']}/LICENSE">#{s['license']}</a></td></tr>
      HTML
    end
    rows.join("\n")
  end

  def format_number(n)
    n.to_s.reverse.scan(/\d{1,3}/).join(".").reverse
  end
end

if $PROGRAM_NAME == __FILE__
  out = ARGV[0] || File.expand_path("../_site", __dir__)
  SiteBuilder.new(out_dir: out).build
  puts "Site gerado em #{out}"
end
