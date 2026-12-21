# frozen_string_literal: true

# Maintainer tool: downloads the icon packages pinned in icons.yml from the npm
# registry and writes normalized SVGs + manifest.json into icons/<set>/.
# Not shipped with the gem.

require "fileutils"
require "json"
require "net/http"
require "rexml/document"
require "rubygems/package"
require "set"
require "stringio"
require "uri"
require "yaml"
require "zlib"

class IconSync
  REGISTRY = "https://registry.npmjs.org"
  DROP_ROOT_ATTRS = %w[width height class aria-hidden data-slot].freeze
  # Vendored SVGs are emitted as html_safe, so anything that can run code is refused.
  ALLOWED_ELEMENTS = %w[svg g path circle rect line polyline polygon ellipse title desc defs
                        clipPath mask linearGradient radialGradient stop].freeze
  FORBIDDEN_ATTR = /\A(on|href\z|xlink:href\z|style\z)/i

  class UnsafeSvg < StandardError; end

  def self.normalize_svg(source)
    root = REXML::Document.new(source).root
    raise ArgumentError, "not an <svg> document" unless root&.name == "svg"

    DROP_ROOT_ATTRS.each { |attr| root.delete_attribute(attr) }
    strip_noise(root)
    check_safe(root)
    serialize(root)
  end

  # Compact XML serializer that keeps attributes in source order.
  def self.serialize(node)
    case node
    when REXML::Element
      attrs = []
      node.attributes.each_attribute { |a| attrs << %( #{a.expanded_name}="#{escape(a.value)}") }
      children = node.children.map { |c| serialize(c) }.join
      tag = "#{node.expanded_name}#{attrs.join}"
      children.empty? ? "<#{tag}/>" : "<#{tag}>#{children}</#{node.expanded_name}>"
    when REXML::Text then escape(node.value, quotes: false)
    when REXML::CData then "<![CDATA[#{node.value}]]>"
    else ""
    end
  end

  def self.escape(value, quotes: true)
    out = value.gsub("&", "&amp;").gsub("<", "&lt;").gsub(">", "&gt;")
    quotes ? out.gsub('"', "&quot;") : out
  end

  def self.check_safe(element)
    raise UnsafeSvg, "element <#{element.expanded_name}> is not allowed" unless ALLOWED_ELEMENTS.include?(element.name)

    element.attributes.each_attribute do |attr|
      raise UnsafeSvg, "attribute #{attr.expanded_name} is not allowed" if attr.expanded_name.match?(FORBIDDEN_ATTR)
    end
    element.children.each do |child|
      case child
      when REXML::Element then check_safe(child)
      when REXML::CData then raise UnsafeSvg, "CDATA is not allowed"
      end
    end
  end

  def self.strip_noise(element)
    element.children.dup.each do |child|
      case child
      when REXML::Comment then element.delete(child)
      when REXML::Text then element.delete(child) if child.to_s.strip.empty?
      when REXML::Element then strip_noise(child)
      end
    end
  end

  def self.extract_tags(json, format)
    data = JSON.parse(json)
    case format
    when "lucide" then data.transform_values { |tags| Array(tags).map(&:to_s) }
    when "tabler" then data.transform_values { |info| Array(info["tags"]).map(&:to_s) }
    else raise ArgumentError, "unknown tags format #{format.inspect}"
    end
  end

  def self.default_fetcher
    lambda do |package, version|
      basename = package.split("/").last
      url = URI("#{REGISTRY}/#{package}/-/#{basename}-#{version}.tgz")
      5.times do
        response = Net::HTTP.get_response(url)
        case response
        when Net::HTTPSuccess then return response.body
        when Net::HTTPRedirection then url = URI(response["location"])
        else raise "GET #{url} failed: #{response.code}"
        end
      end
      raise "too many redirects for #{package}"
    end
  end

  def initialize(config_path:, out_dir:, fetcher: nil)
    @config = YAML.safe_load_file(config_path)
    @out_dir = out_dir
    @fetcher = fetcher || self.class.default_fetcher
  end

  def run
    @config.to_h do |set, conf|
      [set, sync_set(set, conf)]
    end
  end

  private

  def sync_set(set, conf)
    files = read_tarball(@fetcher.call(conf.fetch("package"), conf.fetch("version").to_s))
    set_dir = File.join(@out_dir, set)
    before = previous_names(set_dir)

    FileUtils.rm_rf(set_dir)
    variants = conf.fetch("variants").to_h do |variant, dir|
      prefix = "package/#{dir}/"
      names = files.keys.filter_map do |path|
        next unless path.start_with?(prefix) && path.end_with?(".svg")

        rel = path.delete_prefix(prefix)
        rel.include?("/") ? nil : [File.basename(rel, ".svg"), path]
      end.sort
      FileUtils.mkdir_p(File.join(set_dir, variant))
      names.each do |name, path|
        File.write(File.join(set_dir, variant, "#{name}.svg"), self.class.normalize_svg(files[path]))
      end
      [variant, names.map(&:first)]
    end

    license = files["package/LICENSE"] || files["package/LICENSE.md"]
    File.write(File.join(set_dir, "LICENSE"), license) if license

    tags = {}
    if (tag_conf = conf["tags"]) && (raw = files["package/#{tag_conf.fetch('file')}"])
      all = variants.values.flatten.to_set
      tags = self.class.extract_tags(raw, tag_conf.fetch("format"))
                 .select { |name, list| all.include?(name) && !list.empty? }
                 .sort.to_h
    end

    manifest = {
      "set" => set,
      "label" => conf.fetch("label", set),
      "package" => conf.fetch("package"),
      "version" => conf.fetch("version").to_s,
      "license" => conf.fetch("license"),
      "homepage" => conf["homepage"],
      "default_variant" => conf.fetch("default_variant"),
      "variants" => variants,
      "tags" => tags
    }.compact
    File.write(File.join(set_dir, "manifest.json"), JSON.generate(manifest), encoding: "UTF-8")

    after = variants.flat_map { |v, names| names.map { |n| "#{v}/#{n}" } }
    { added: (after - before).size, removed: (before - after).size, total: after.size }
  end

  def previous_names(set_dir)
    path = File.join(set_dir, "manifest.json")
    return [] unless File.exist?(path)

    JSON.parse(File.read(path, encoding: "UTF-8")).fetch("variants", {}).flat_map { |v, names| names.map { |n| "#{v}/#{n}" } }
  end

  def read_tarball(bytes)
    files = {}
    Zlib::GzipReader.wrap(StringIO.new(bytes)) do |gz|
      Gem::Package::TarReader.new(gz) do |tar|
        tar.each do |entry|
          files[entry.full_name] = (+(entry.read || "")).force_encoding("UTF-8") if entry.file?
        end
      end
    end
    files
  end
end
