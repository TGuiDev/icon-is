# frozen_string_literal: true

# Prints, as JSON, what the gem renders: a digest of every bundled icon and
# the full output for a list of option cases. parity.test.mjs compares with it.

require "digest"
require "json"
require_relative "../../lib/icon_is"

CASES = [
  { size: 20, class: "text-red-500" },
  { size: "1.5em", class: ["a", nil, ["b c"], { "on" => true, "off" => false }] },
  { title: %(Curtir "já" <b> & 'ok') },
  { title: "" },
  { data: { action: "dialog#close", user_id: 7, none: nil }, aria: { label: %(a"b) } },
  { stroke_width: 1.5, fill: "red", focusable: false, hidden: true },
  { title: "t", aria: { label: "x" } },
  { onclick: %("><script>) }
].freeze
ICONS = [%w[lucide outline heart], %w[thesvg color github]].freeze

icons = IconIs.sets.flat_map do |set|
  IconIs.set(set).variants.flat_map do |variant|
    IconIs.icons(set: set, variant: variant).map do |name|
      ["#{set}/#{variant}/#{name}", Digest::MD5.hexdigest(IconIs.svg(name, set: set, variant: variant))]
    end
  end
end
cases = ICONS.product(CASES).map do |(set, variant, name), options|
  { icon: "#{set}/#{variant}/#{name}", options: options,
    svg: IconIs.svg(name, set: set, variant: variant, **options) }
end
sets = IconIs::BUILTIN_SETS.transform_values { |variants, default| { variants: variants, default: default } }

puts JSON.generate(version: IconIs::VERSION, icons: icons.to_h, cases: cases, sets: sets)
