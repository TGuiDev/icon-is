# frozen_string_literal: true

require "json"
require "did_you_mean"
require "set"

module IconIs
  # A named icon set (e.g. :lucide) backed by a directory with one folder per
  # variant and a manifest.json listing the available names.
  class IconSet
    NAME_FORMAT = /\A[a-z0-9]+(?:-[a-z0-9]+)*\z/

    attr_reader :name, :path, :variants, :default_variant

    def initialize(name:, path:, variants:, default_variant:)
      @name = name.to_sym
      @path = Pathname.new(path.to_s)
      @variants = variants.map(&:to_sym).freeze
      @default_variant = default_variant.to_sym
      @names = {}
    end

    # Loaded lazily; concurrent first calls may both parse, with identical results.
    def manifest
      @manifest ||= JSON.parse(path.join("manifest.json").read(encoding: "UTF-8")).freeze
    end

    def tags
      manifest.fetch("tags", {})
    end

    def icons(variant = nil)
      names_for(resolve_variant(variant)).to_a.sort
    end

    def exists?(icon, variant = nil)
      key = IconIs.normalize_name(icon)
      key.match?(NAME_FORMAT) && names_for(resolve_variant(variant)).include?(key)
    rescue UnknownVariant
      false
    end

    def read(icon, variant = nil)
      variant = resolve_variant(variant)
      key = IconIs.normalize_name(icon)
      unless key.match?(NAME_FORMAT) && names_for(variant).include?(key)
        raise IconNotFound, not_found_message(icon, key, variant)
      end

      path.join(variant.to_s, "#{key}.svg").read(encoding: "UTF-8")
    end

    def resolve_variant(variant)
      return default_variant if variant.nil?

      variant = variant.to_sym
      return variant if variants.include?(variant)

      raise UnknownVariant,
            "Unknown variant #{variant.inspect} for #{name}. " \
            "Available: #{variants.map(&:inspect).join(', ')}"
    end

    private

    def names_for(variant)
      @names[variant] ||= Set.new(manifest.fetch("variants").fetch(variant.to_s, [])).freeze
    end

    def not_found_message(icon, key, variant)
      msg = "Icon #{icon.to_s.inspect} not found in #{name}/#{variant}."
      suggestion = DidYouMean::SpellChecker.new(dictionary: names_for(variant).to_a).correct(key).first
      suggestion ? "#{msg} Did you mean #{suggestion.inspect}?" : msg
    end
  end
end
