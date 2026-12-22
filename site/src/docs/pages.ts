// The documentation pages, in reading order. vite.config.ts builds one HTML file per page.
export type DocPage = { slug: string; title: string; group: string; description: string }

export const DOC_GROUPS = ["Começar", "Guias", "Ícones", "Ruby", "JavaScript", "Manutenção"] as const

export const DOC_PAGES: DocPage[] = [
  { slug: "index", group: "Começar", title: "Introdução", description: "Ícones e logos em SVG para Ruby, JavaScript, React e HTML." },
  { slug: "instalacao", group: "Começar", title: "Instalação", description: "Adicione a icon_is ao seu projeto em um minuto." },
  { slug: "uso-basico", group: "Começar", title: "Uso básico", description: "O helper icon, os conjuntos e os nomes dos ícones." },
  { slug: "tamanho-e-cor", group: "Guias", title: "Tamanho e cor", description: "Ajuste o tamanho, a cor e a espessura do traço." },
  { slug: "classes-e-atributos", group: "Guias", title: "Classes e atributos", description: "Classes condicionais, data-*, aria-* e outros atributos." },
  { slug: "acessibilidade", group: "Guias", title: "Acessibilidade", description: "Ícones decorativos, ícones com significado e botões só com ícone." },
  { slug: "conjuntos", group: "Ícones", title: "Conjuntos", description: "Lucide, Heroicons, Tabler e theSVG: variantes, versões e licenças." },
  { slug: "variantes", group: "Ícones", title: "Variantes", description: "Outline, solid, mini, micro e filled." },
  { slug: "marcas", group: "Ícones", title: "Logos de marcas", description: "Logos de empresas e produtos do theSVG, em cor ou em uma cor só." },
  { slug: "rails", group: "Ruby", title: "Rails", description: "Views, partials, link_to e helpers." },
  { slug: "ruby-puro", group: "Ruby", title: "Ruby puro e Sinatra", description: "Use IconIs.svg em qualquer código Ruby." },
  { slug: "phlex", group: "Ruby", title: "Phlex", description: "Ícones em componentes Phlex." },
  { slug: "view-component", group: "Ruby", title: "ViewComponent", description: "Ícones em componentes do ViewComponent." },
  { slug: "configuracao", group: "Ruby", title: "Configuração", description: "Conjunto, tamanho e classe padrão para o projeto todo." },
  { slug: "icone-inexistente", group: "Ruby", title: "Ícone inexistente", description: "O que acontece quando o nome não existe." },
  { slug: "api", group: "Ruby", title: "API da gem", description: "Todos os métodos públicos da gem." },
  { slug: "javascript", group: "JavaScript", title: "JavaScript e TypeScript", description: "O pacote icon-is do npm: os mesmos ícones em qualquer projeto JS ou TS." },
  { slug: "react", group: "JavaScript", title: "React", description: "Cada ícone como um componente React, com tipos." },
  { slug: "cdn", group: "JavaScript", title: "CDN", description: "A tag <icon-is> em qualquer página HTML, sem instalar nada." },
  { slug: "atualizar-icones", group: "Manutenção", title: "Atualizar os ícones", description: "Como trazer versões novas dos conjuntos." },
]

export const docHref = (slug: string) => (slug === "index" ? "docs/" : `docs/${slug}.html`)
