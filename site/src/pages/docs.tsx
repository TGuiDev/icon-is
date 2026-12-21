import { useEffect, useState } from "react"

import { CodeBlock } from "@/components/code-block"
import { CommandSearch, useCommandShortcut } from "@/components/command-search"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { formatNumber, loadIconData, type Icon, type IconData } from "@/lib/data"

const SECTIONS = [
  ["instalacao", "Instalação"],
  ["uso", "Uso"],
  ["opcoes", "Opções"],
  ["configuracao", "Configuração"],
  ["erros", "Ícone inexistente"],
  ["conjuntos", "Conjuntos"],
  ["atualizar", "Atualizar os ícones"],
] as const

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mt-12 scroll-mt-20 border-b pb-2 text-2xl font-semibold tracking-tight first:mt-0">
      {children}
    </h2>
  )
}

const P = ({ children }: { children: React.ReactNode }) => <p className="leading-7 [&:not(:first-child)]:mt-4">{children}</p>
const C = ({ children }: { children: React.ReactNode }) => (
  <code className="bg-muted relative rounded px-[0.3rem] py-[0.2rem] font-mono text-[0.85em]">{children}</code>
)

function Table({ head, rows }: { head: React.ReactNode[]; rows: React.ReactNode[][] }) {
  return (
    <div className="my-6 w-full overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>{head.map((h, i) => <th key={i} className="px-4 py-2.5 text-left font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t">
              {r.map((c, j) => <td key={j} className="px-4 py-2.5 align-top">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function DocsPage() {
  const [data, setData] = useState<IconData | null>(null)
  const [cmdOpen, setCmdOpen] = useState(false)
  useCommandShortcut(setCmdOpen)
  useEffect(() => {
    loadIconData().then(setData).catch(() => {})
  }, [])

  const openIcon = (icon: Icon) => {
    location.href = `./?q=${encodeURIComponent(icon.name)}&icon=${icon.set}/${icon.variant}/${icon.name}`
  }
  const counts = new Map<string, number>()
  data?.icons.forEach((i) => counts.set(i.set, (counts.get(i.set) ?? 0) + 1))

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader page="docs" version={data?.version} onSearch={() => setCmdOpen(true)} />
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-10 px-4 py-10 sm:px-6 md:grid-cols-[200px_minmax(0,1fr)]">
        <aside className="hidden md:block">
          <nav className="sticky top-24 flex flex-col gap-1 text-sm" aria-label="Nesta página">
            <p className="mb-2 font-medium">Nesta página</p>
            {SECTIONS.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="text-muted-foreground hover:text-foreground py-1 transition-colors">{label}</a>
            ))}
          </nav>
        </aside>

        <article className="max-w-3xl min-w-0">
          <h1 className="text-4xl font-semibold tracking-tight">Documentação</h1>
          <p className="text-muted-foreground mt-3 text-lg">
            A icon_is coloca ícones de Lucide, Heroicons e Tabler no seu HTML como SVG inline. A cor segue o CSS (<C>currentColor</C>).
            São {data ? formatNumber(data.icons.length) : "milhares de"} ícones, todos dentro da gem: nada é buscado na internet enquanto o
            app roda.
          </p>

          <div className="mt-12">
            <H2 id="instalacao">Instalação</H2>
            <P>Adicione ao <C>Gemfile</C> e rode <C>bundle install</C>, ou use o comando abaixo:</P>
            <CodeBlock code="bundle add icon_is" className="mt-4" />
            <P>No Rails, o helper <C>icon</C> já fica disponível em todas as views. Precisa de Ruby 3.1 ou mais novo.</P>

            <H2 id="uso">Uso</H2>
            <h3 className="mt-6 text-lg font-semibold">Em views Rails</h3>
            <CodeBlock
              className="mt-3"
              code={`<%= icon "heart" %>
<%= icon "heart", set: :lucide, size: 20, class: "text-red-500" %>
<%= icon "home", set: :heroicons, variant: :solid %>
<%= icon "bell", set: :tabler, variant: :filled, title: "Notificações" %>
<%= icon "x", data: { action: "dialog#close" }, stroke_width: 1.5 %>`}
            />
            <h3 className="mt-8 text-lg font-semibold">Em Ruby puro</h3>
            <CodeBlock
              className="mt-3"
              code={`require "icon_is"

IconIs.svg("heart", set: :lucide, size: 24)  # => "<svg ...>...</svg>"
IconIs.exists?("heart", set: :lucide)        # => true
IconIs.sets                                   # => [:lucide, :heroicons, :tabler]
IconIs.icons(set: :tabler, variant: :filled)  # => ["accessible", ...]`}
            />
            <P>Funciona igual em Sinatra, Hanami, Phlex, ViewComponent ou qualquer lugar que monte HTML.</P>

            <H2 id="opcoes">Opções</H2>
            <Table
              head={["Opção", "O que faz"]}
              rows={[
                [<C>set:</C>, <>Conjunto: <C>:lucide</C>, <C>:heroicons</C> ou <C>:tabler</C>. Padrão: o da configuração (<C>:lucide</C>).</>],
                [<C>variant:</C>, <>Variante do conjunto, como <C>:solid</C> ou <C>:filled</C>. Padrão: <C>:outline</C>.</>],
                [<C>size:</C>, <>Largura e altura. Número vira pixels (<C>20</C>); texto passa direto (<C>"1.5em"</C>). Padrão: 24.</>],
                [<C>class:</C>, <>Classes CSS: texto, array (<C>["btn", ("on" if ativo)]</C>) ou hash (<C>{"{ \"on\" => ativo }"}</C>), somadas à classe padrão.</>],
                [<C>title:</C>, <>Texto para leitores de tela. Com ele o SVG ganha <C>role="img"</C> e um <C>{"<title>"}</C>. Sem ele o ícone é decorativo (<C>aria-hidden="true"</C>).</>],
                [<><C>data:</C>, <C>aria:</C></>, <>Hashes que viram <C>data-*</C> e <C>aria-*</C>.</>],
                ["outros", <>Qualquer outro atributo vai para o <C>{"<svg>"}</C>. Underscore vira hífen: <C>stroke_width: 1.5</C> gera <C>stroke-width="1.5"</C>. Os valores são sempre escapados.</>],
              ]}
            />
            <P>Nomes aceitam underscore e símbolos: <C>icon :arrow_right</C> é o mesmo que <C>icon "arrow-right"</C>.</P>

            <H2 id="configuracao">Configuração</H2>
            <P>Crie <C>config/initializers/icon_is.rb</C> se quiser mudar os padrões:</P>
            <CodeBlock
              className="mt-4"
              code={`IconIs.configure do |c|
  c.default_set   = :lucide   # conjunto usado quando não passar set:
  c.default_size  = 24        # tamanho quando não passar size:
  c.default_class = "icon"    # classe somada a todo ícone (padrão: nenhuma)
  c.on_missing    = :raise    # :raise ou :warn
end`}
            />

            <H2 id="erros">Ícone inexistente</H2>
            <P>Se o nome não existir, a gem levanta <C>IconIs::IconNotFound</C> com uma sugestão:</P>
            <CodeBlock className="mt-4" code={`Icon "hart" not found in lucide/outline. Did you mean "heart"?`} />
            <P>
              Em produção, o padrão é <C>:warn</C>: a página não quebra. No lugar do ícone sai um comentário HTML, e o aviso vai para o
              log. Em desenvolvimento e teste o padrão é <C>:raise</C>, para você ver o erro na hora.
            </P>

            <H2 id="conjuntos">Conjuntos</H2>
            <Table
              head={["Conjunto", "set:", "Variantes", "Ícones", "Versão", "Licença"]}
              rows={
                data
                  ? [...data.sets.values()].map((s) => [
                      <a className="font-medium underline underline-offset-4" href={s.homepage}>{s.label}</a>,
                      <C>:{s.id}</C>,
                      <span className="flex flex-wrap gap-1">{s.variants.map((v) => <C key={v}>:{v}</C>)}</span>,
                      formatNumber(counts.get(s.id) ?? 0),
                      s.version,
                      <a className="underline underline-offset-4" href={`icons/${s.id}/LICENSE`}>{s.license}</a>,
                    ])
                  : [["Carregando…", "", "", "", "", ""]]
              }
            />
            <P>
              No Heroicons, <C>:outline</C> e <C>:solid</C> são de 24px, <C>:mini</C> de 20px e <C>:micro</C> de 16px. As licenças originais
              vão junto na gem, em <C>{"icons/<conjunto>/LICENSE"}</C>.
            </P>

            <H2 id="atualizar">Atualizar os ícones</H2>
            <P>Para quem mantém a gem: as versões ficam fixadas em <C>icons.yml</C>. Mude a versão e rode:</P>
            <CodeBlock className="mt-4" code="bundle exec rake icons:sync" />
            <P>O comando baixa o pacote do npm, padroniza os SVGs, atualiza <C>icons/</C> e mostra quantos ícones entraram e saíram.</P>
          </div>
        </article>
      </div>
      <SiteFooter />
      <CommandSearch open={cmdOpen} onOpenChange={setCmdOpen} data={data} onSelect={openIcon} />
    </div>
  )
}
