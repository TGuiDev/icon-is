# frozen_string_literal: true

module IconIs
  # View helper: <%= icon "heart", set: :lucide, size: 20, class: "text-red-500" %>
  module Helper
    def icon(name, **options)
      IconIs.svg(name, **options).html_safe
    rescue IconNotFound, UnknownSet, UnknownVariant => e
      raise unless IconIs.config.on_missing == :warn

      IconIs::Helper.report_missing(e.message)
      message = e.message.gsub("&", "&amp;").gsub("<", "&lt;").gsub(">", "&gt;").gsub(/-(?=-)/, "- ")
      "<!-- icon_is: #{message} -->".html_safe
    end

    def self.report_missing(message)
      if defined?(::Rails) && ::Rails.respond_to?(:logger) && ::Rails.logger
        ::Rails.logger.warn("[icon_is] #{message}")
      else
        Kernel.warn("[icon_is] #{message}")
      end
    end
  end
end
