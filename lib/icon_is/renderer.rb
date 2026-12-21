# frozen_string_literal: true

require "cgi/escape"

module IconIs
  # Turns a stored SVG file into an <svg> string with the caller's attributes.
  module Renderer
    SVG_PATTERN = %r{\A\s*<svg\b([^>]*)>(.*)</svg>\s*\z}m
    ATTR_PATTERN = /([^\s=]+)\s*=\s*"([^"]*)"/
    ATTR_NAME = /\A[a-zA-Z_:][-a-zA-Z0-9_:.]*\z/
    NESTED = %i[data aria].freeze

    @cache = {}
    @lock = Mutex.new

    class << self
      def render(name, set: nil, variant: nil, size: nil, title: nil, **attrs)
        icon_set = IconIs.set(set)
        variant = icon_set.resolve_variant(variant)
        base_attrs, body = parsed(icon_set, variant, name)

        out = base_attrs.dup
        dim = (size || IconIs.config.default_size).to_s
        out["width"] = dim
        out["height"] = dim

        classes = class_list([IconIs.config.default_class, attrs.delete(:class) || attrs.delete("class")])
        out["class"] = classes.join(" ") unless classes.empty?

        flatten_attrs(attrs).each do |key, value|
          raise ArgumentError, "Invalid attribute name: #{key.inspect}" unless key.match?(ATTR_NAME)

          case value
          when nil, false then out.delete(key)
          when true then out[key] = key
          else out[key] = value.to_s
          end
        end

        if title
          out["role"] = "img"
          out.delete("aria-hidden")
          body = "<title>#{CGI.escapeHTML(title.to_s)}</title>#{body}"
        elsif !out.key?("aria-label") && !out.key?("aria-labelledby")
          out["aria-hidden"] = "true"
        end

        attr_string = out.map { |k, v| %(#{k}="#{CGI.escapeHTML(v)}") }.join(" ")
        "<svg #{attr_string}>#{body}</svg>"
      end

      def clear_cache!
        @lock.synchronize { @cache = {} }
      end

      private

      def parsed(icon_set, variant, name)
        key = [icon_set.name, variant, IconIs.normalize_name(name)]
        @cache[key] || begin
          source = icon_set.read(name, variant)
          match = SVG_PATTERN.match(source) or raise Error, "Malformed SVG for #{key.join('/')}"
          attrs = match[1].scan(ATTR_PATTERN).to_h { |k, v| [k, CGI.unescapeHTML(v)] }.freeze
          entry = [attrs, match[2].strip].freeze
          @lock.synchronize { @cache[key] ||= entry }
        end
      end

      # Accepts strings, arrays (nested, with nils) and { "name" => condition } hashes.
      def class_list(value)
        case value
        when nil, false then []
        when Array then value.flat_map { |v| class_list(v) }
        when Hash then value.select { |_, on| on }.keys.flat_map { |k| class_list(k) }
        else value.to_s.split
        end
      end

      def flatten_attrs(attrs)
        attrs.each_with_object({}) do |(key, value), out|
          if NESTED.include?(key.to_sym) && value.is_a?(Hash)
            value.each { |k, v| out["#{key}-#{dasherize(k)}"] = v }
          else
            out[dasherize(key)] = value
          end
        end
      end

      def dasherize(key)
        key.to_s.tr("_", "-")
      end
    end
  end

  def self.svg(name, set: nil, variant: nil, size: nil, title: nil, **attrs)
    Renderer.render(name, set: set, variant: variant, size: size, title: title, **attrs)
  end
end
