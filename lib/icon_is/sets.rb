# frozen_string_literal: true

module IconIs
  # name => [variants, default variant]
  BUILTIN_SETS = {
    lucide: [%i[outline], :outline],
    heroicons: [%i[outline solid mini micro], :outline],
    tabler: [%i[outline filled], :outline],
    thesvg: [%i[color mono light dark], :color]
  }.freeze

  BUILTIN_SETS.each do |name, (variants, default_variant)|
    register_set(name, path: ROOT.join("icons", name.to_s), variants: variants, default_variant: default_variant)
  end
end
