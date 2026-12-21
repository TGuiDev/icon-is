# frozen_string_literal: true

module IconIs
  class Error < StandardError; end
  class IconNotFound < Error; end
  class UnknownSet < Error; end
  class UnknownVariant < Error; end
end
