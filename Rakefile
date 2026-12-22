# frozen_string_literal: true

require "rake/testtask"

Rake::TestTask.new(:test) do |t|
  t.libs << "test" << "lib"
  t.test_files = FileList["test/**/*_test.rb"]
  t.warning = false
end

task default: :test

namespace :icons do
  desc "Baixa os conjuntos fixados em icons.yml e regenera icons/"
  task :sync do
    require_relative "tools/icon_sync"
    result = IconSync.new(config_path: File.expand_path("icons.yml", __dir__),
                          out_dir: File.expand_path("icons", __dir__)).run
    result.each do |set, r|
      line = format("%-10s %5d icons  (+%d / -%d)", set, r[:total], r[:added], r[:removed])
      line += format("  %d ignorados (SVG inseguro)", r[:skipped]) if r[:skipped].positive?
      puts line
    end
  end
end

namespace :js do
  js_dir = File.expand_path("js", __dir__)

  desc "Compila o pacote npm em js/dist/ (precisa de Node)"
  task :build do
    sh "npm ci", chdir: js_dir unless File.directory?(File.join(js_dir, "node_modules"))
    sh "npm run build", chdir: js_dir
  end

  desc "Testa o pacote npm e compara os ícones com os da gem"
  task test: :build do
    sh "npm test", chdir: js_dir
  end
end

namespace :site do
  site_dir = File.expand_path("site", __dir__)

  desc "Gera os dados do site (ícones e icons.json) em site/public/"
  task :data do
    require_relative "site/build"
    puts "Dados do site gerados em #{SiteBuilder.new.build}"
  end

  desc "Gera o site estático em _site/ (precisa de Node)"
  task build: :data do
    sh "npm ci", chdir: site_dir unless File.directory?(File.join(site_dir, "node_modules"))
    sh "npm run build", chdir: site_dir
  end

  desc "Abre o site em modo de desenvolvimento (precisa de Node)"
  task dev: :data do
    sh "npm ci", chdir: site_dir unless File.directory?(File.join(site_dir, "node_modules"))
    sh "npm run dev", chdir: site_dir
  end

  desc "Serve _site/ em http://localhost:8000"
  task serve: :build do
    sh "ruby -run -e httpd _site -p 8000"
  end
end
