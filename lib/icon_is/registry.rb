# frozen_string_literal: true

module IconIs
  REGISTRY_LOCK = Mutex.new
  private_constant :REGISTRY_LOCK

  class << self
    def register_set(name, path:, variants:, default_variant:)
      set = IconSet.new(name: name, path: path, variants: variants, default_variant: default_variant)
      REGISTRY_LOCK.synchronize { registry[set.name] = set }
      set
    end

    def sets
      registry.keys
    end

    def set(name = nil)
      name = (name || config.default_set).to_sym
      registry.fetch(name) do
        raise UnknownSet, "Unknown icon set #{name.inspect}. Available: #{sets.map(&:inspect).join(', ')}"
      end
    end

    def icons(set: nil, variant: nil)
      self.set(set).icons(variant)
    end

    def exists?(name, set: nil, variant: nil)
      self.set(set).exists?(name, variant)
    rescue UnknownSet
      false
    end

    def normalize_name(name)
      name.to_s.tr("_", "-").downcase
    end

    private

    def registry
      @registry ||= {}
    end
  end
end
