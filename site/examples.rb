# frozen_string_literal: true

# Renders the documentation examples in site/examples.yml with the gem itself,
# so the site always shows what the gem really outputs.
#
#   lang: erb  -> rendered with ActionView and the `icon` helper; "html" holds the output.
#   lang: ruby -> lines ending in "# =>" get the value of that line appended;
#                 lines ending in "# !>" get the exception they raise.
#   setup:     -> Ruby evaluated before the example; the configuration is reset after it.

require "yaml"
require "action_view"
require_relative "../lib/icon_is"
require "icon_is/helper"

class ExampleRenderer
  VALUE_MARK = /\s*# =>\s*\z/
  RAISE_MARK = /\s*# !>\s*\z/

  def initialize(path)
    @examples = YAML.safe_load_file(path)
  end

  def render_all
    @examples.to_h { |id, ex| [id, render(id, ex)] }
  end

  private

  def render(id, ex)
    IconIs.reset_config!
    IconIs::Renderer.clear_cache!
    eval(ex["setup"], TOPLEVEL_BINDING.dup, "setup") if ex["setup"] # rubocop:disable Security/Eval
    code = ex.fetch("code").strip
    case ex.fetch("lang")
    when "erb" then { "lang" => "erb", "code" => code, "html" => render_erb(code) }
    when "ruby" then { "lang" => "ruby", "code" => annotate(code) }
    else raise ArgumentError, "unknown lang #{ex['lang'].inspect}"
    end
  rescue StandardError => e
    raise "example #{id.inspect} failed: #{e.class}: #{e.message}"
  ensure
    IconIs.reset_config!
  end

  def render_erb(code)
    view = view_class.new(ActionView::LookupContext.new([]), {}, nil)
    original_warn = IconIs::Helper.method(:report_missing)
    IconIs::Helper.define_singleton_method(:report_missing) { |_msg| nil }
    view.render(inline: code).to_s
  ensure
    IconIs::Helper.define_singleton_method(:report_missing, original_warn) if original_warn
  end

  def view_class
    @view_class ||= ActionView::Base.with_empty_template_cache.tap { |k| k.include(IconIs::Helper) }
  end

  def annotate(code)
    context = Object.new.instance_eval { binding }
    pending = +""
    rows = code.lines.map(&:chomp).map do |line|
      if line.match?(VALUE_MARK) || line.match?(RAISE_MARK)
        expr = line.sub(VALUE_MARK, "").sub(RAISE_MARK, "")
        source = pending + expr
        pending = +""
        if line.match?(RAISE_MARK)
          begin
            eval(source, context) # rubocop:disable Security/Eval
            raise "expected #{expr.strip} to raise"
          rescue IconIs::Error => e
            [expr, "# !> #{e.class}: #{e.message}"]
          end
        else
          [expr, "# => #{show(eval(source, context))}"] # rubocop:disable Security/Eval
        end
      else
        pending << line << "\n"
        [line, nil]
      end
    end
    eval(pending, context) unless pending.strip.empty? # rubocop:disable Security/Eval

    width = rows.select { |_, note| note }.map { |expr, _| expr.length }.max.to_i
    rows.map { |expr, note| note ? "#{expr.ljust(width)}  #{note}" : expr }.join("\n")
  end

  def show(value)
    case value
    when String then value.length > 44 ? "#{value[0, 40].inspect.chomp('"')}…\"" : value.inspect
    when Array then value.size > 4 ? "[#{value.first(3).map { |v| show(v) }.join(', ')}, …]" : value.inspect
    else value.inspect
    end
  end
end
