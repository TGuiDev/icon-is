# frozen_string_literal: true

require_relative "lib/icon_is/version"

Gem::Specification.new do |spec|
  spec.name = "icon_is"
  spec.version = IconIs::VERSION
  spec.authors = ["TGuiDev"]
  spec.summary = "Inline SVG icons (Lucide, Heroicons, Tabler) and brand logos (theSVG) for Ruby and Rails"
  spec.description = "Render icons from Lucide, Heroicons and Tabler, and brand logos from theSVG, as inline SVG " \
                     "with a Rails `icon` helper or IconIs.svg. No runtime dependencies, no network."
  spec.homepage = "https://github.com/TGuiDev/icon-is"
  spec.license = "MIT"
  spec.required_ruby_version = ">= 3.1"

  spec.metadata["source_code_uri"] = spec.homepage
  spec.metadata["documentation_uri"] = "https://tguidev.github.io/icon-is/docs/"
  spec.metadata["changelog_uri"] = "#{spec.homepage}/blob/main/CHANGELOG.md"
  spec.metadata["rubygems_mfa_required"] = "true"

  spec.files = Dir["lib/**/*.rb", "icons/**/*", "LICENSE.txt", "README.md", "CHANGELOG.md"]
  spec.require_paths = ["lib"]
end
