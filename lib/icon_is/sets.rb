# frozen_string_literal: true

module IconIs
  BUILTIN_SETS = {
    lucide: %i[outline],
    heroicons: %i[outline solid mini micro],
    tabler: %i[outline filled]
  }.freeze

  BUILTIN_SETS.each do |name, variants|
    register_set(name, path: ROOT.join("icons", name.to_s), variants: variants, default_variant: :outline)
  end
end
