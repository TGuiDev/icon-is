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
require_relative "../lib/icon_is"

class IconSync
  REGISTRY = "https://registry.npmjs.org"
  DROP_ROOT_ATTRS = %w[width height class aria-hidden data-slot role version id style].freeze
  # Vendored SVGs are emitted as html_safe, so anything that can run code or load
  # something from outside the document is refused.
  ALLOWED_ELEMENTS = %w[svg g path circle rect line polyline polygon ellipse title desc defs
                        clipPath mask linearGradient radialGradient stop use symbol pattern
                        filter feGaussianBlur feOffset feColorMatrix feBlend feFlood feComposite
                        feMerge feMergeNode feMorphology feDropShadow].freeze
  DROP_ELEMENTS = %w[title desc].freeze
  FORBIDDEN_ATTR = /\Aon/i
  HREF_ATTR = /\A(?:xlink:)?href\z/
  LOCAL_REF = /\A#[A-Za-z_][\w.:-]*\z/
  # CSS properties an inline style may carry; each becomes a presentation attribute.
  STYLE_PROPERTIES = %w[fill fill-opacity fill-rule stroke stroke-width stroke-linecap stroke-linejoin
                        stroke-miterlimit stroke-dasharray stroke-dashoffset stroke-opacity opacity
                        clip-rule stop-color stop-opacity color display visibility
                        color-interpolation-filters].freeze
  # Editor leftovers that do nothing in a browser and are dropped.
  IGNORED_STYLE = /\A(?:-inkscape-|enable-background\z|isolation\z|mix-blend-mode\z|font-|line-height\z|letter-spacing\z)/
  UNSAFE_VALUE = /javascript:|expression\s*\(|\\|@import|url\(\s*(?!#)/i

  class UnsafeSvg < StandardError; end

  # id_prefix rewrites every id (and the url(#id) / href="#id" pointing to it) so
  # that two icons inlined in the same page never share an id.
  # current_color: true gives a root without fill fill="currentColor".
  def self.normalize_svg(source, id_prefix: nil, current_color: false)
    root = REXML::Document.new(source).root
    raise ArgumentError, "not an <svg> document" unless root&.name == "svg"

    inline_styles(root)
    DROP_ROOT_ATTRS.each { |attr| root.delete_attribute(attr) }
    root.attributes.each_attribute.map(&:expanded_name).grep(/\Axmlns:/).each { |a| root.delete_attribute(a) }
    root.add_attribute("fill", "currentColor") if current_color && !root.attributes["fill"]
    strip_noise(root)
    check_safe(root)
    prefix_ids(root, id_prefix) if id_prefix
    serialize(root)
  end

  # Turns style="fill:#fff;opacity:.5" into fill="#fff" opacity=".5".
  def self.inline_styles(element)
    if (style = element.attributes["style"])
      element.delete_attribute("style")
      style.split(";").each do |decl|
        prop, value = decl.split(":", 2).map { |part| part&.strip }
        next if prop.nil? || prop.empty?

        prop = prop.downcase
        next if prop.match?(IGNORED_STYLE)
        raise UnsafeSvg, "style property #{prop} is not allowed" unless STYLE_PROPERTIES.include?(prop) && value && !value.empty?

        element.add_attribute(prop, value.sub(/\s*!important\z/, ""))
      end
    end
    element.elements.each { |child| inline_styles(child) }
  end

  def self.prefix_ids(root, prefix)
    ids = {}
    each_element(root) do |el|
      next unless (id = el.attributes["id"])

      ids[id] = "#{prefix}#{id.gsub(/[^\w-]/, '_')}"
      el.add_attribute("id", ids[id])
    end
    return if ids.empty?

    each_element(root) do |el|
      el.attributes.each_attribute.to_a.each do |attr|
        next if attr.expanded_name == "id"

        value = attr.value.gsub(/url\(\s*#([^)\s]+)\s*\)/) { ids.key?(Regexp.last_match(1)) ? "url(##{ids[Regexp.last_match(1)]})" : Regexp.last_match(0) }
        value = "##{ids[value[1..]]}" if attr.expanded_name.match?(HREF_ATTR) && ids.key?(value[1..])
        el.add_attribute(attr.expanded_name, value) unless value == attr.value
      end
    end
  end

  def self.each_element(element, &block)
    yield element
    element.elements.each { |child| each_element(child, &block) }
  end

  # Compact XML serializer that keeps attributes in source order.
  def self.serialize(node)
    case node
    when REXML::Element
      attrs = []
      node.attributes.each_attribute do |a|
        name = a.expanded_name == "xlink:href" ? "href" : a.expanded_name
        attrs << %( #{name}="#{escape(a.value)}")
      end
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
    raise UnsafeSvg, "element <#{element.expanded_name}> is not allowed" unless ALLOWED_ELEMENTS.include?(element.name) && element.prefix.to_s.empty?

    element.attributes.each_attribute do |attr|
      name = attr.expanded_name
      raise UnsafeSvg, "attribute #{name} is not allowed" if name.match?(FORBIDDEN_ATTR) || name == "style"
      if name.match?(HREF_ATTR)
        raise UnsafeSvg, "#{name} must point inside the icon" unless attr.value.match?(LOCAL_REF)
      elsif attr.value.match?(UNSAFE_VALUE)
        raise UnsafeSvg, "attribute #{name} has an unsafe value"
      end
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
      when REXML::Element
        DROP_ELEMENTS.include?(child.name) ? element.delete(child) : strip_noise(child)
      end
    end
  end

  # @thesvg/icons ships one ES module per brand: a variantSvgs object of template
  # strings plus `export const key = <json>;` lines. Returns nil for a module that
  # is not a brand (index, helpers) or that uses template features we cannot read.
  def self.parse_thesvg_module(js)
    meta = js.scan(/^export const (\w+) = (.+);$/).to_h
    return nil unless meta["slug"] && meta["license"]

    variants = js.scan(/^  "(\w+)": `(.*?)`,?$/m).to_h
    return nil if variants.empty? || variants.values.any? { |svg| svg.include?("${") || svg.include?("\\") }

    data = %w[slug title hex categories aliases license url].to_h { |k| [k, meta[k] && JSON.parse(meta[k])] }
    data.merge("variants" => variants)
  rescue JSON::ParserError
    nil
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

    sources, tags, meta = conf["format"] == "thesvg" ? thesvg_sources(files, conf) : directory_sources(files, conf)
    mono = Array(conf["current_color"]).map(&:to_s)
    skipped = []

    FileUtils.rm_rf(set_dir)
    variants = sources.to_h do |variant, icons|
      FileUtils.mkdir_p(File.join(set_dir, variant))
      written = icons.sort.filter_map do |name, source|
        prefix = conf["format"] == "thesvg" ? "#{set}-#{variant}-#{name}-" : nil
        svg = begin
          self.class.normalize_svg(source, id_prefix: prefix, current_color: mono.include?(variant))
        rescue UnsafeSvg, REXML::ParseException
          raise unless conf["skip_unsafe"]

          skipped << "#{variant}/#{name}"
          next
        end
        File.write(File.join(set_dir, variant, "#{name}.svg"), svg)
        name
      end
      [variant, written]
    end

    license = files["package/LICENSE"] || files["package/LICENSE.md"]
    File.write(File.join(set_dir, "LICENSE"), license) if license

    all = variants.values.flatten.to_set
    tags = tags.select { |name, list| all.include?(name) && !list.empty? }.sort.to_h

    manifest = {
      "set" => set,
      "label" => conf.fetch("label", set),
      "kind" => conf.fetch("kind", "icons"),
      "package" => conf.fetch("package"),
      "version" => conf.fetch("version").to_s,
      "license" => conf.fetch("license"),
      "homepage" => conf["homepage"],
      "default_variant" => conf.fetch("default_variant"),
      "variants" => variants,
      "tags" => tags
    }.compact
    File.write(File.join(set_dir, "manifest.json"), JSON.generate(manifest), encoding: "UTF-8")
    if meta
      meta = meta.select { |name, _| all.include?(name) }.sort.to_h
      File.write(File.join(set_dir, "meta.json"), JSON.generate(meta), encoding: "UTF-8")
    end

    after = variants.flat_map { |v, names| names.map { |n| "#{v}/#{n}" } }
    { added: (after - before).size, removed: (before - after).size, total: after.size, skipped: skipped.size }
  end

  # Packages that ship plain SVG files, one folder per variant.
  def directory_sources(files, conf)
    sources = conf.fetch("variants").to_h do |variant, dir|
      prefix = "package/#{dir}/"
      icons = files.each_with_object({}) do |(path, body), out|
        next unless path.start_with?(prefix) && path.end_with?(".svg")

        rel = path.delete_prefix(prefix)
        out[File.basename(rel, ".svg")] = body unless rel.include?("/")
      end
      [variant, icons]
    end

    tags = {}
    if (tag_conf = conf["tags"]) && (raw = files["package/#{tag_conf.fetch('file')}"])
      tags = self.class.extract_tags(raw, tag_conf.fetch("format"))
    end
    [sources, tags, nil]
  end

  # @thesvg/icons: one module per brand. Only brands whose license is in the
  # config's allowlist are kept; the rest are trademarks without a license to
  # redistribute them.
  def thesvg_sources(files, conf)
    allowed = Array(conf["licenses"])
    allowed_prefixes = Array(conf["license_prefixes"])
    map = conf.fetch("variants")
    sources = map.keys.to_h { |v| [v, {}] }
    tags = {}
    meta = {}

    files.each do |path, body|
      next unless path.start_with?("package/dist/") && path.end_with?(".js")

      brand = self.class.parse_thesvg_module(body) or next
      name = brand["slug"].to_s
      license = brand["license"].to_s
      next unless name.match?(IconIs::IconSet::NAME_FORMAT)
      next unless allowed.include?(license) || allowed_prefixes.any? { |p| license.start_with?(p) }

      map.each do |variant, source_key|
        svg = brand["variants"][source_key] and sources[variant][name] = svg
      end
      words = [brand["title"], *brand["aliases"], *brand["categories"]].compact.map { |w| w.to_s.downcase.strip }
      tags[name] = words.uniq.reject { |w| w.empty? || w == name }
      meta[name] = [brand["title"], brand["hex"], license, brand["url"]]
    end
    [sources, tags, meta]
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
