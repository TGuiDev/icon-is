// The documentation pages, in reading order. vite.config.ts builds one HTML file per page.
export type DocPage = { slug: string; title: string; group: string; description: string }

export const DOC_GROUPS = ["Primeiros passos", "Guias", "Integrações", "Referência", "Manutenção"] as const

export const DOC_PAGES: DocPage[] = [
  { slug: "index", group: "Primeiros passos", title: "Introdução", description: "O que é a icon_is e por que usar SVG inline." },
  { slug: "instalacao", group: "Primeiros passos", title: "Instalação", description: "Adicione a gem ao seu projeto em um minuto." },
  { slug: "uso-basico", group: "Primeiros passos", title: "Uso básico", description: "O helper icon, os conjuntos e os nomes dos ícones." },
  { slug: "tamanho-e-cor", group: "Guias", title: "Tamanho e cor", description: "Ajuste o tamanho, a cor e a espessura do traço." },
  { slug: "variantes", group: "Guias", title: "Variantes", description: "Outline, solid, mini, micro e filled." },
  { slug: "marcas", group: "Guias", title: "Logos de marcas", description: "Logos de empresas e produtos do theSVG, em cor ou em uma cor só." },
  { slug: "acessibilidade", group: "Guias", title: "Acessibilidade", description: "Ícones decorativos, ícones com significado e botões só com ícone." },
  { slug: "classes-e-atributos", group: "Guias", title: "Classes e atributos", description: "Classes condicionais, data-*, aria-* e outros atributos." },
  { slug: "configuracao", group: "Guias", title: "Configuração", description: "Conjunto, tamanho e classe padrão para o projeto todo." },
  { slug: "icone-inexistente", group: "Guias", title: "Ícone inexistente", description: "O que acontece quando o nome não existe." },
  { slug: "rails", group: "Integrações", title: "Rails", description: "Views, partials, link_to e helpers." },
  { slug: "ruby-puro", group: "Integrações", title: "Ruby puro e Sinatra", description: "Use IconIs.svg em qualquer código Ruby." },
  { slug: "phlex", group: "Integrações", title: "Phlex", description: "Ícones em componentes Phlex." },
  { slug: "view-component", group: "Integrações", title: "ViewComponent", description: "Ícones em componentes do ViewComponent." },
  { slug: "javascript", group: "Integrações", title: "JavaScript e TypeScript", description: "O pacote icon-is do npm: os mesmos ícones em qualquer projeto JS ou TS." },
  { slug: "react", group: "Integrações", title: "React", description: "Cada ícone como um componente React, com tipos." },
  { slug: "cdn", group: "Integrações", title: "CDN", description: "A tag <icon-is> em qualquer página HTML, sem instalar nada." },
  { slug: "api", group: "Referência", title: "API", description: "Todos os métodos públicos da gem." },
  { slug: "conjuntos", group: "Referência", title: "Conjuntos", description: "Lucide, Heroicons, Tabler e theSVG: variantes, versões e licenças." },
  { slug: "atualizar-icones", group: "Manutenção", title: "Atualizar os ícones", description: "Como trazer versões novas dos conjuntos." },
]

export const docHref = (slug: string) => (slug === "index" ? "docs/" : `docs/${slug}.html`)
