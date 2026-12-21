# frozen_string_literal: true

require "test_helper"
require "tmpdir"
require "yaml"
require_relative "../site/examples"

class SiteExamplesTest < Minitest::Test
  def render(yaml)
    Dir.mktmpdir do |dir|
      path = File.join(dir, "examples.yml")
      File.write(path, yaml)
      return ExampleRenderer.new(path).render_all
    end
  end

  def teardown
    IconIs.reset_config!
  end

  def test_erb_example_is_rendered_by_the_gem
    out = render(<<~YAML)
      basic:
        lang: erb
        code: |
          <div class="flex gap-2"><%= icon "heart", size: 16 %></div>
    YAML
    ex = out.fetch("basic")
    assert_equal "erb", ex["lang"]
    assert_equal %(<div class="flex gap-2"><%= icon "heart", size: 16 %></div>), ex["code"]
    assert_equal %(<div class="flex gap-2">#{IconIs.svg('heart', set: :lucide, size: 16)}</div>), ex["html"]
  end

  def test_setup_is_applied_and_config_reset_afterwards
    out = render(<<~YAML)
      warn:
        lang: erb
        setup: IconIs.config.on_missing = :warn
        code: <%= icon "hart" %>
    YAML
    assert_equal %(<!-- icon_is: Icon "hart" not found in lucide/outline. Did you mean "heart"? -->), out["warn"]["html"]
    assert_equal :raise, IconIs.config.on_missing
  end

  def test_ruby_example_is_annotated
    out = render(<<~YAML)
      api:
        lang: ruby
        code: |
          require "icon_is"

          IconIs.exists?("heart", set: :lucide) # =>
          IconIs.sets # =>
          IconIs.svg("heart") # =>
          IconIs.svg("hart") # !>
    YAML
    lines = out["api"]["code"].lines.map(&:rstrip)
    assert_equal 'require "icon_is"', lines[0]
    assert_equal "", lines[1]
    assert_match(/\AIconIs\.exists\?\("heart", set: :lucide\) +# => true\z/, lines[2])
    assert_match(/\AIconIs\.sets +# => \[:lucide, :heroicons, :tabler/, lines[3])
    assert_match(/\AIconIs\.svg\("heart"\) +# => "<svg xmlns=.*…"\z/, lines[4])
    assert_match(/\AIconIs\.svg\("hart"\) +# !> IconIs::IconNotFound: Icon "hart" not found in lucide\/outline\. Did you mean "heart"\?\z/, lines[5])
    # annotations are aligned
    assert_equal 1, lines[2..5].map { |l| l.index("#") }.uniq.size
    assert_nil out["api"]["html"]
  end

  def test_broken_example_fails_the_build
    error = assert_raises(RuntimeError) do
      render(<<~YAML)
        broken:
          lang: erb
          code: <%= icon "does-not-exist" %>
      YAML
    end
    assert_match(/example "broken"/, error.message)
  end

  def test_real_examples_file_renders
    out = ExampleRenderer.new(File.expand_path("../site/examples.yml", __dir__)).render_all
    assert_operator out.size, :>=, 20
    out.each_value { |ex| assert(ex["html"] || ex["lang"] == "ruby") }
  end
end
