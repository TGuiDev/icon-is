# frozen_string_literal: true

module IconIs
  class Configuration
    ON_MISSING = %i[raise warn].freeze

    attr_accessor :default_set, :default_size, :default_class
    attr_reader :on_missing

    def initialize
      @default_set = :lucide
      @default_size = 24
      @default_class = nil
      @on_missing = :raise
      @on_missing_set = false
    end

    def on_missing=(value)
      value = value.to_sym
      unless ON_MISSING.include?(value)
        raise ArgumentError, "on_missing must be one of #{ON_MISSING.map(&:inspect).join(', ')}"
      end

      @on_missing_set = true
      @on_missing = value
    end

    # True once the user set on_missing explicitly (used by the Railtie).
    def on_missing_set?
      @on_missing_set
    end
  end
end
