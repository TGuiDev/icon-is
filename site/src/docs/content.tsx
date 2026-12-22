import { docHref } from "@/docs/pages"
import { InstallTabs } from "@/components/install-tabs"
import { A, C, Callout, Cards, Code, Example, H2, H3, P, Platforms, Table, UL } from "@/docs/ui"
import { formatNumber, type IconData } from "@/lib/data"
import { href } from "@/lib/paths"
import { cdnUrl } from "@/lib/snippets"

const doc = (slug: string) => href(docHref(slug))

type Ctx = { data: IconData | null }

function Introducao({ data }: Ctx) {
  return (
    <>
      <Example id="intro-hero" />
      <P>
        A <strong>icon_is</strong> reúne ícones de <A href="https://lucide.dev">Lucide</A>, <A href="https://heroicons.com">Heroicons</A> e{" "}
        <A href="https://tabler.io/icons">Tabler</A> e logos de marcas do <A href="https://thesvg.org">theSVG</A>:{" "}
        {data ? formatNumber(data.icons.length) : "milhares de"} SVGs, com os mesmos nomes e opções em Ruby e em JavaScript.
      </P>
      <H2 id="comece">Comece pela sua plataforma</H2>
      <Cards
        items={[
          { href: doc("rails"), title: "Rails", text: "O helper icon em qualquer view.", glyph: "thesvg/ruby-on-rails" },
          { href: doc("ruby-puro"), title: "Ruby puro e Sinatra", text: "IconIs.svg devolve o SVG como texto.", glyph: "gem" },
          { href: doc("javascript"), title: "JavaScript e TypeScript", text: "O pacote npm icon-is, com tipos.", glyph: "braces" },
          { href: doc("react"), title: "React", text: "Um componente para cada ícone.", glyph: "atom" },
          { href: doc("cdn"), title: "HTML via CDN", text: "A tag <icon-is>, sem instalar nada.", glyph: "code-xml" },
          { href: href("icones.html"), title: "Galeria", text: "Busque um ícone e copie o código.", glyph: "search" },
        ]}
      />
      <H2 id="por-que">Por que SVG inline</H2>
      <UL>
        <li><strong>A cor segue o CSS.</strong> Os ícones usam <C>currentColor</C>: uma classe como <C>text-red-500</C> no ícone ou no elemento pai já muda a cor.</li>
        <li><strong>Sem fonte de ícones.</strong> O SVG vai junto do HTML, e o navegador não carrega mais nada.</li>
        <li><strong>Só o que você usa.</strong> Em Ruby, cada ícone é lido do disco no primeiro uso. Em JavaScript, só os importados entram no bundle.</li>
        <li><strong>Sem internet em produção.</strong> Na gem e no pacote npm os arquivos já estão no projeto. Só a tag via CDN depende da rede.</li>
      </UL>
    </>
  )
}

function Instalacao({ data }: Ctx) {
  const version = data?.version ?? "0.1.0"
  return (
    <>
      <InstallTabs version={version} />
      <H2 id="ruby">Ruby e Rails</H2>
      <P>Rode <C>bundle add icon_is</C> no projeto ou adicione ao <C>Gemfile</C> e rode <C>bundle install</C>:</P>
      <Code lang="ruby" title="Gemfile" code={`gem "icon_is"`} />
      <P>No Rails não precisa configurar nada. Reinicie o servidor e teste em qualquer view:</P>
      <Example id="basic-default" title="app/views/pages/home.html.erb" />
      <P>Fora do Rails, use <C>IconIs.svg</C>, que devolve o SVG como texto:</P>
      <Example id="install-check" />
      <Callout title="Requisitos">Ruby 3.1 ou mais novo. A gem não tem nenhuma dependência.</Callout>
      <H2 id="npm">JavaScript, TypeScript e React</H2>
      <P>O mesmo pacote serve para os três:</P>
      <Code lang="shell" code="npm install icon-is" />
      <Code
        lang="tsx"
        code={`import { svg } from "icon-is"
import { heart } from "icon-is/lucide"        // para svg(heart)
import { Heart } from "icon-is/react/lucide"  // para <Heart />`}
      />
      <P>Continue em <A href={doc("javascript")}>JavaScript e TypeScript</A> ou <A href={doc("react")}>React</A>.</P>
      <H2 id="cdn">CDN</H2>
      <P>Em uma página HTML, basta o script:</P>
      <Code
        lang="html"
        title="index.html"
        code={`<script type="module" src="${cdnUrl(version)}"></script>

<icon-is name="heart"></icon-is>`}
      />
      <P>Veja os atributos da tag em <A href={doc("cdn")}>CDN</A>.</P>
    </>
  )
}

function UsoBasico() {
  return (
    <>
      <H2 id="helper">O helper icon</H2>
      <P>Passe o nome do ícone. Sem outras opções, ele vem do Lucide, com 24px:</P>
      <Example id="basic-default" />
      <H2 id="conjuntos">Escolhendo o conjunto</H2>
      <P>
        Use <C>set:</C> para escolher entre <C>:lucide</C>, <C>:heroicons</C> e <C>:tabler</C>. O mesmo nome pode existir em mais de um
        conjunto, com desenhos diferentes:
      </P>
      <Example id="basic-sets" />
      <P>
        Cada conjunto tem suas <A href={doc("variantes")}>variantes</A>, como <C>:solid</C> ou <C>:filled</C>. Para não repetir{" "}
        <C>set:</C> em todo lugar, defina um <A href={doc("configuracao")}>conjunto padrão</A>.
      </P>
      <H2 id="nomes">Nomes dos ícones</H2>
      <P>
        Os nomes são os mesmos dos sites oficiais, em inglês e com hífens. Também aceitam símbolos e underscore, então as três formas
        abaixo dão o mesmo ícone:
      </P>
      <Example id="basic-names" />
      <Callout>
        Não sabe o nome? Use a <A href={href("icones.html")}>galeria</A> ou aperte <C>⌘K</C> em qualquer página para buscar pelo nome ou por tags,
        como “love” ou “arrow”.
      </Callout>
      <H2 id="opcoes">Todas as opções</H2>
      <Table
        head={["Opção", "O que faz", "Padrão"]}
        rows={[
          [<C>set:</C>, "Conjunto de ícones.", <C>:lucide</C>],
          [<C>variant:</C>, <>Variante do conjunto (<A href={doc("variantes")}>ver lista</A>).</>, <C>:outline</C>],
          [<C>size:</C>, <>Largura e altura. Número vira pixels; texto passa direto (<C>"1em"</C>).</>, <C>24</C>],
          [<C>class:</C>, <>Classes CSS: texto, array ou hash (<A href={doc("classes-e-atributos")}>detalhes</A>).</>, "—"],
          [<C>title:</C>, <>Texto para leitores de tela (<A href={doc("acessibilidade")}>detalhes</A>).</>, "—"],
          [<><C>data:</C> <C>aria:</C></>, <>Hashes que viram <C>data-*</C> e <C>aria-*</C>.</>, "—"],
          ["outros", <>Viram atributos do <C>{"<svg>"}</C>; <C>_</C> vira <C>-</C>.</>, "—"],
        ]}
      />
      <Platforms
        js={`import { svg } from "icon-is"
import { user } from "icon-is/lucide"
import { user as userSolid } from "icon-is/heroicons/solid"

svg(user, { size: 20 })
svg(userSolid)`}
        react={`import { User } from "icon-is/react/lucide"
import { User as UserSolid } from "icon-is/react/heroicons/solid"

<User size={20} />
<UserSolid />`}
        cdn={`<icon-is name="user" size="20"></icon-is>
<icon-is name="user" set="heroicons" variant="solid"></icon-is>`}
      >
        <P>
          Os conjuntos, as variantes e as opções são os mesmos. Muda só a forma de escrever: veja <A href={doc("javascript")}>JavaScript e
          TypeScript</A>, <A href={doc("react")}>React</A> e <A href={doc("cdn")}>CDN</A>.
        </P>
      </Platforms>
    </>
  )
}

function TamanhoECor() {
  return (
    <>
      <H2 id="tamanho">Tamanho</H2>
      <P>Um número em <C>size:</C> define largura e altura em pixels:</P>
      <Example id="size-number" />
      <H3 id="tamanho-texto">Acompanhando o texto</H3>
      <P>Passe um texto para usar qualquer unidade CSS. Com <C>"1em"</C>, o ícone fica do tamanho da fonte ao redor:</P>
      <Example id="size-em" />
      <H2 id="cor">Cor</H2>
      <P>
        Os ícones são desenhados com <C>currentColor</C>, ou seja, usam a cor do texto. Qualquer classe ou estilo que muda a cor do
        texto muda a cor do ícone:
      </P>
      <Example id="color-classes" />
      <Callout>A cor também vem do elemento pai. Um ícone dentro de um link azul fica azul, sem nenhuma classe.</Callout>
      <H2 id="traco">Espessura do traço</H2>
      <P>
        Os ícones de contorno (Lucide, Tabler e o outline do Heroicons) aceitam <C>stroke_width:</C>, que vira o atributo{" "}
        <C>stroke-width</C>:
      </P>
      <Example id="color-stroke" />
      <Platforms
        js={`svg(star, { size: 32, class: "text-amber-500", stroke_width: 1.5 })
svg(star, { size: "1em" })`}
        react={`<Star size={32} className="text-amber-500" strokeWidth={1.5} />
<Star size="1em" />`}
        cdn={`<icon-is name="star" size="32" class="text-amber-500" stroke-width="1.5"></icon-is>
<icon-is name="star" size="1em"></icon-is>`}
      />
    </>
  )
}

function Variantes() {
  return (
    <>
      <P>Cada conjunto tem um estilo padrão e alguns têm variações. Escolha com <C>variant:</C>.</P>
      <Table
        head={["Conjunto", "Variantes", "Padrão"]}
        rows={[
          [<C>:lucide</C>, <C>:outline</C>, <C>:outline</C>],
          [<C>:heroicons</C>, <><C>:outline</C> <C>:solid</C> <C>:mini</C> <C>:micro</C></>, <C>:outline</C>],
          [<C>:tabler</C>, <><C>:outline</C> <C>:filled</C></>, <C>:outline</C>],
          [<C>:thesvg</C>, <><C>:color</C> <C>:mono</C> <C>:light</C> <C>:dark</C></>, <C>:color</C>],
        ]}
      />
      <P>As variantes dos logos de marca estão em <A href={doc("marcas")}>Logos de marcas</A>.</P>
      <H2 id="heroicons">Heroicons</H2>
      <P>
        <C>:outline</C> e <C>:solid</C> são desenhados para 24px. <C>:mini</C> é preenchido e desenhado para 20px, e <C>:micro</C> para
        16px. Use cada um no tamanho para o qual foi feito:
      </P>
      <Example id="variants-heroicons" />
      <H2 id="tabler">Tabler</H2>
      <P>O Tabler tem cerca de 5.700 ícones de contorno e 1.400 preenchidos. Nem todo ícone existe nas duas variantes.</P>
      <Example id="variants-tabler" />
      <Callout kind="warning" title="Variante inexistente">
        Pedir uma variante que o conjunto não tem, como <C>set: :lucide, variant: :solid</C>, levanta{" "}
        <C>IconIs::UnknownVariant</C> com a lista das variantes válidas.
      </Callout>
    </>
  )
}

function Acessibilidade() {
  return (
    <>
      <H2 id="decorativo">Ícones decorativos</H2>
      <P>
        Por padrão o ícone é decorativo: sai com <C>aria-hidden="true"</C>, e leitores de tela o ignoram. É o certo quando há texto ao
        lado dizendo o mesmo:
      </P>
      <Example id="a11y-decorative" />
      <H2 id="com-significado">Ícones com significado</H2>
      <P>
        Quando o ícone sozinho transmite uma informação, passe <C>title:</C>. O SVG ganha <C>role="img"</C> e um{" "}
        <C>{"<title>"}</C>, que o leitor de tela anuncia. Abra a aba “HTML gerado” para ver:
      </P>
      <Example id="a11y-title" />
      <H2 id="botao">Botões só com ícone</H2>
      <P>Em um botão sem texto, coloque o rótulo no próprio botão com <C>aria-label</C> e deixe o ícone decorativo:</P>
      <Example id="a11y-icon-button" />
      <Callout>
        Se você passar <C>aria_label:</C> (ou <C>aria: {"{ label: … }"}</C>) direto no ícone, a gem não adiciona{" "}
        <C>aria-hidden</C>.
      </Callout>
      <Platforms
        js={`svg(circleAlert, { title: "Atenção" })`}
        react={`<CircleAlert title="Atenção" />

<button aria-label="Fechar">
  <X size={16} />
</button>`}
        cdn={`<icon-is name="circle-alert" title="Atenção"></icon-is>

<button aria-label="Fechar">
  <icon-is name="x" size="16"></icon-is>
</button>`}
      />
    </>
  )
}

function ClassesEAtributos() {
  return (
    <>
      <H2 id="classes">Classes condicionais</H2>
      <P>
        <C>class:</C> aceita texto, array ou hash, como o <C>class_names</C> do Rails. Valores <C>nil</C> e <C>false</C> são
        ignorados:
      </P>
      <Example id="attrs-class-array" />
      <Example id="attrs-class-hash" />
      <P>
        As classes passadas são somadas à <A href={doc("configuracao")}>classe padrão</A>, se você tiver configurado uma.
      </P>
      <H2 id="data-aria">data-* e aria-*</H2>
      <P>Hashes em <C>data:</C> e <C>aria:</C> viram atributos com prefixo. Útil com Stimulus e Turbo:</P>
      <Example id="attrs-data" />
      <H2 id="outros">Outros atributos</H2>
      <P>
        Qualquer outra opção vira um atributo do <C>{"<svg>"}</C>. <C>true</C> repete o nome, <C>false</C> e <C>nil</C> removem o
        atributo:
      </P>
      <Example id="attrs-other" />
      <Callout title="Segurança">
        Os valores são sempre escapados, então texto vindo do usuário não injeta HTML. Nomes de atributo inválidos levantam{" "}
        <C>ArgumentError</C>.
      </Callout>
      <Platforms
        js={`svg(bookmark, {
  class: ["size-6", { "text-blue-500": ativo }],
  data: { action: "click->menu#toggle" },
  id: "favorito",
})`}
        react={`<Bookmark
  className={ativo ? "size-6 text-blue-500" : "size-6"}
  data-action="click->menu#toggle"
  id="favorito"
/>`}
        cdn={`<icon-is name="bookmark" class="text-blue-500" id="favorito"></icon-is>`}
      >
        <P>Na tag da CDN, classes e outros atributos ficam na própria tag, não no <C>{"<svg>"}</C> de dentro.</P>
      </Platforms>
    </>
  )
}

function Configuracao() {
  return (
    <>
      <P>
        No Rails, crie <C>config/initializers/icon_is.rb</C>. Fora do Rails, rode o mesmo bloco depois do <C>require</C>.
      </P>
      <Code lang="ruby"
        title="config/initializers/icon_is.rb"
        code={`IconIs.configure do |c|
  c.default_set   = :lucide   # conjunto quando não passar set:
  c.default_size  = 24        # tamanho quando não passar size:
  c.default_class = nil       # classe somada a todo ícone
  c.on_missing    = :raise    # :raise ou :warn
end`}
      />
      <Table
        head={["Opção", "Valores", "Padrão"]}
        rows={[
          [<C>default_set</C>, <><C>:lucide</C>, <C>:heroicons</C>, <C>:tabler</C></>, <C>:lucide</C>],
          [<C>default_size</C>, <>número ou texto CSS</>, <C>24</C>],
          [<C>default_class</C>, "texto ou nil", <C>nil</C>],
          [<C>on_missing</C>, <><C>:raise</C>, <C>:warn</C></>, <><C>:raise</C>; <C>:warn</C> em produção no Rails</>],
        ]}
      />
      <H2 id="classe-padrao">Classe e tamanho padrão</H2>
      <P>Com a configuração abaixo, todo ícone sai com 20px e a classe <C>shrink-0</C>, e as classes de cada chamada são somadas:</P>
      <Code lang="ruby" code={`IconIs.configure do |c|
  c.default_class = "shrink-0"
  c.default_size = 20
end`} />
      <Example id="config-default-class" />
      <H2 id="conjunto-padrao">Conjunto padrão</H2>
      <P>Se o projeto usa principalmente outro conjunto, defina-o como padrão e omita <C>set:</C>:</P>
      <Code lang="ruby" code="IconIs.configure { |c| c.default_set = :tabler }" />
      <Example id="config-default-set" />
      <P>O comportamento de <C>on_missing</C> está em <A href={doc("icone-inexistente")}>Ícone inexistente</A>.</P>
    </>
  )
}

function Marcas() {
  return (
    <>
      <P>
        O conjunto <C>:thesvg</C> traz logos de empresas, produtos e projetos open source, do <A href="https://thesvg.org">theSVG</A>. Use o
        mesmo helper, com <C>set: :thesvg</C>:
      </P>
      <Example id="brands-color" />
      <P>
        O nome é o mesmo do theSVG, em minúsculas e com hífens: <C>"ruby-on-rails"</C>, <C>"postgresql"</C>. Procure na{" "}
        <A href={href("marcas.html")}>galeria de marcas</A> ou com <C>⌘K</C>.
      </P>
      <H2 id="variantes">Variantes</H2>
      <Table
        head={["Variante", "O que é", "Marcas"]}
        rows={[
          [<C>:color</C>, "O logo nas cores da marca. É o padrão.", "quase todas"],
          [<C>:mono</C>, <>Uma cor só, que segue a cor do texto (<C>currentColor</C>).</>, "cerca de 60%"],
          [<C>:light</C>, "Versão feita para fundo claro.", "poucas"],
          [<C>:dark</C>, "Versão feita para fundo escuro.", "poucas"],
        ]}
      />
      <H2 id="uma-cor">Em uma cor só</H2>
      <P>
        Com <C>variant: :mono</C>, o logo pega a cor do texto, como os outros ícones. Fica bom em rodapés, listas de integrações e
        botões:
      </P>
      <Example id="brands-mono" />
      <Example id="brands-login" />
      <Callout kind="warning" title="Nem toda marca tem todas as variantes">
        Antes de usar <C>:mono</C>, <C>:light</C> ou <C>:dark</C>, confira na galeria ou com <C>IconIs.exists?</C>. Pedir uma variante
        que a marca não tem levanta <C>IconIs::IconNotFound</C>.
      </Callout>
      <Example id="brands-query" />
      <H2 id="fundo">Fundo claro e escuro</H2>
      <P>
        Alguns logos são quase todos pretos ou brancos e somem em um fundo da mesma cor. Na galeria eles aparecem sobre um fundo que
        contrasta; na sua página, escolha a versão certa:
      </P>
      <UL>
        <li>Se o fundo muda com o tema, use <C>:mono</C>, que acompanha a cor do texto.</li>
        <li>
          Para manter as cores, use <C>:light</C> e <C>:dark</C> quando a marca tiver as duas, e mostre a do tema atual. Com Tailwind:
        </li>
      </UL>
      <Example id="brands-theme" />
      <H2 id="licencas">Licenças e uso de marcas</H2>
      <P>
        Cada logo tem a sua licença, que aparece na galeria e fica em <C>icons/thesvg/meta.json</C> dentro da gem. Só entram logos com
        licença aberta (como CC0, MIT, Apache e CC-BY). Os marcados no theSVG como “Trademark”, “Proprietary”, “Unknown”, não comerciais
        ou sem derivados ficaram de fora.
      </P>
      <P>
        A licença cobre o arquivo SVG. O logo continua sendo uma marca registrada: use-o para indicar o produto (um botão “Entrar com
        GitHub”, uma lista de integrações), sem alterar o desenho e sem dar a entender que a marca apoia o seu projeto.
      </P>
    </>
  )
}

function IconeInexistente() {
  return (
    <>
      <H2 id="erro">O erro e a sugestão</H2>
      <P>Um nome, conjunto ou variante que não existe levanta um erro com uma mensagem clara e, quando possível, uma sugestão:</P>
      <Example id="missing-raise" />
      <Table
        head={["Erro", "Quando"]}
        rows={[
          [<C>IconIs::IconNotFound</C>, "O nome não existe no conjunto e variante pedidos."],
          [<C>IconIs::UnknownVariant</C>, "O conjunto não tem essa variante."],
          [<C>IconIs::UnknownSet</C>, "O conjunto não existe."],
        ]}
      />
      <P>Os três herdam de <C>IconIs::Error</C>.</P>
      <H2 id="producao">Em produção</H2>
      <P>
        Com <C>on_missing = :warn</C>, o helper não levanta erro: no lugar do ícone sai um comentário HTML, e a mensagem vai para o log.
        Assim um nome errado não derruba uma página em produção:
      </P>
      <Example id="missing-warn" />
      <Callout title="Padrão no Rails">
        Em produção o padrão é <C>:warn</C>; em desenvolvimento e teste é <C>:raise</C>, para o erro aparecer na hora. Se você configurar{" "}
        <C>on_missing</C>, vale o que você configurou. <C>IconIs.svg</C> sempre levanta o erro; o <C>:warn</C> vale para o helper.
      </Callout>
    </>
  )
}

function Rails() {
  return (
    <>
      <H2 id="views">Views e partials</H2>
      <P>O helper <C>icon</C> funciona em qualquer view, partial ou layout, e devolve HTML seguro (não precisa de <C>raw</C>).</P>
      <H2 id="link-to">Com link_to e button_to</H2>
      <P>Use a forma com bloco para juntar ícone e texto:</P>
      <Example id="rails-link" />
      <H2 id="flash">Mensagens de flash</H2>
      <P>Como é Ruby comum, dá para escolher o ícone e a cor dinamicamente:</P>
      <Example id="rails-flash" />
      <H2 id="helpers">Em helpers</H2>
      <P>Dentro de módulos de helper, <C>icon</C> também está disponível:</P>
      <Code lang="ruby"
        title="app/helpers/status_helper.rb"
        code={`module StatusHelper
  def status_badge(pedido)
    tag.span(class: "badge") do
      safe_join([icon(pedido.pago? ? "circle-check" : "clock", size: 14), pedido.status_humanizado], " ")
    end
  end
end`}
      />
      <H2 id="producao">Produção</H2>
      <P>
        Em produção, um ícone inexistente não derruba a página: veja <A href={doc("icone-inexistente")}>Ícone inexistente</A>. Os SVGs
        ficam em cache na memória do processo depois da primeira leitura.
      </P>
    </>
  )
}

function RubyPuro() {
  return (
    <>
      <H2 id="svg">IconIs.svg</H2>
      <P>
        Fora do Rails, <C>IconIs.svg</C> aceita as mesmas opções do helper e devolve uma <C>String</C> com o SVG:
      </P>
      <Example id="ruby-plain" />
      <H2 id="sinatra">Sinatra</H2>
      <P>Crie um helper com o mesmo nome do Rails e use nas views ERB:</P>
      <Code lang="ruby"
        title="app.rb"
        code={`require "sinatra"
require "icon_is"

helpers do
  def icon(name, **options)
    IconIs.svg(name, **options)
  end
end

get "/" do
  erb :index
end`}
      />
      <Code lang="erb" title="views/index.erb" code={`<h1><%= icon "rocket", class: "logo" %> Meu app</h1>`} />
      <Callout>
        O ERB do Sinatra não escapa HTML por padrão, então o SVG entra direto. Se o seu projeto liga o escape automático, marque o texto
        como seguro do jeito que o seu template engine pede.
      </Callout>
    </>
  )
}

function Phlex() {
  return (
    <>
      <P>
        Phlex escapa todo texto, então o SVG precisa ser marcado como seguro. Crie um método <C>icon</C> no componente base:
      </P>
      <H2 id="phlex-2">Phlex 2</H2>
      <Code lang="ruby"
        title="app/components/base.rb"
        code={`class Components::Base < Phlex::HTML
  def icon(name, **options)
    raw(safe(IconIs.svg(name, **options)))
  end
end`}
      />
      <H2 id="phlex-1">Phlex 1</H2>
      <Code lang="ruby"
        title="app/components/application_component.rb"
        code={`class ApplicationComponent < Phlex::HTML
  def icon(name, **options)
    unsafe_raw IconIs.svg(name, **options)
  end
end`}
      />
      <H2 id="uso">Usando no componente</H2>
      <Code lang="ruby"
        title="app/components/alerta.rb"
        code={`class Components::Alerta < Components::Base
  def initialize(mensagem) = @mensagem = mensagem

  def view_template
    div(class: "alerta") do
      icon "circle-alert", size: 16
      span { @mensagem }
    end
  end
end`}
      />
      <Callout>
        Marcar como seguro é tranquilo aqui: o SVG vem dos arquivos da gem, e todos os atributos que você passa são escapados por ela.
      </Callout>
    </>
  )
}

function ViewComponent() {
  return (
    <>
      <H2 id="helpers">Pelo proxy helpers</H2>
      <P>Sem configurar nada, use <C>helpers.icon</C> no template ou no Ruby do componente:</P>
      <Code lang="erb" title="app/components/botao_component.html.erb" code={`<button class="botao">
  <%= helpers.icon @icone, size: 16 %>
  <%= content %>
</button>`} />
      <H2 id="include">Incluindo o helper</H2>
      <P>
        Para escrever só <C>icon</C>, inclua <C>IconIs::Helper</C> no componente base:
      </P>
      <Code lang="ruby"
        title="app/components/application_component.rb"
        code={`class ApplicationComponent < ViewComponent::Base
  include IconIs::Helper
end`}
      />
      <Code lang="erb" title="app/components/botao_component.html.erb" code={`<button class="botao">
  <%= icon @icone, size: 16 %>
  <%= content %>
</button>`} />
      <P>
        O helper incluído respeita a configuração <A href={doc("icone-inexistente")}><C>on_missing</C></A>, como nas views do Rails.
      </P>
    </>
  )
}

function JavaScript() {
  return (
    <>
      <H2 id="instalar">Instalar</H2>
      <Code lang="shell" code="npm install icon-is" />
      <P>O pacote tem os mesmos ícones e a mesma versão da gem, não tem dependências e já traz os tipos do TypeScript.</P>
      <H2 id="usar">Usar</H2>
      <P>
        Importe o ícone do conjunto e passe para <C>svg</C>, que devolve o SVG como texto. Funciona no navegador e no servidor:
      </P>
      <Code lang="tsx"
        code={`import { svg } from "icon-is"
import { heart, arrowRight } from "icon-is/lucide"

svg(heart)                                          // "<svg …>…</svg>"
svg(arrowRight, { size: 20, class: "text-red-500" })
svg(heart, { title: "Curtir", "stroke-width": 1.5 })

document.querySelector("#curtir").innerHTML = svg(heart)`}
      />
      <Callout>Só os ícones importados entram no seu bundle. Um nome que não existe dá erro ao compilar com TypeScript.</Callout>
      <H2 id="conjuntos">Conjuntos e variantes</H2>
      <P>O caminho do import escolhe o conjunto. Sem variante, vale a padrão:</P>
      <Code lang="tsx"
        code={`import { home } from "icon-is/heroicons"           // outline
import { home as homeSolid } from "icon-is/heroicons/solid"
import { bell } from "icon-is/tabler/filled"
import { github } from "icon-is/thesvg/mono"`}
      />
      <P>
        Também dá para importar um ícone só, pelo nome original. É o melhor caminho para os logos do theSVG, porque o módulo com todos eles é
        grande e pesa no modo de desenvolvimento. Aqui o TypeScript não confere o nome; quem avisa é o bundler:
      </P>
      <Code lang="tsx" code={`import github from "icon-is/thesvg/color/github"`} />
      <H2 id="nomes">Nomes</H2>
      <Table
        head={["Ícone", "No import", "Regra"]}
        rows={[
          [<C>arrow-right</C>, <C>arrowRight</C>, "Hífen vira maiúscula."],
          [<C>2fa</C>, <C>_2fa</C>, <>Dígito no início ganha <C>_</C>.</>],
          [<C>delete</C>, <C>delete_</C>, <>Palavra reservada do JavaScript ganha <C>_</C> no fim.</>],
        ]}
      />
      <P>Na <A href={href("icones.html")}>galeria</A>, a aba JS/TS de cada ícone já traz o import pronto.</P>
      <H2 id="opcoes">Opções</H2>
      <Table
        head={["Opção", "O que faz"]}
        rows={[
          [<C>size</C>, <>Largura e altura. Padrão: <C>24</C>.</>],
          [<C>class</C>, <>Texto, array ou objeto (<C>{"{ ativo: true }"}</C>).</>],
          [<C>title</C>, "Texto para leitores de tela. Sem ele o ícone é decorativo."],
          [<><C>data</C> <C>aria</C></>, <>Objetos que viram <C>data-*</C> e <C>aria-*</C>.</>],
          ["outros", <>Viram atributos do <C>{"<svg>"}</C>. Os valores são sempre escapados.</>],
        ]}
      />
    </>
  )
}

function ReactPage() {
  return (
    <>
      <H2 id="instalar">Instalar</H2>
      <Code lang="shell" code="npm install icon-is" />
      <P>Precisa de React 18 ou mais novo.</P>
      <H2 id="usar">Usar</H2>
      <Code lang="tsx"
        code={`import { Heart, ArrowRight } from "icon-is/react/lucide"
import { Home } from "icon-is/react/heroicons/solid"

export function Curtir() {
  return (
    <button>
      <Heart size={20} className="text-red-500" strokeWidth={1.5} /> Curtir
    </button>
  )
}`}
      />
      <P>
        Os componentes aceitam <C>size</C>, <C>title</C>, <C>ref</C> e qualquer outra prop de <C>{"<svg>"}</C>, como <C>onClick</C> e{" "}
        <C>style</C>. Também funcionam em Server Components.
      </P>
      <H2 id="nomes">Nomes</H2>
      <P>
        <C>arrow-right</C> vira <C>ArrowRight</C>, e <C>2fa</C> vira <C>_2fa</C>. Alguns nomes são iguais aos do próprio JavaScript, como{" "}
        <C>Map</C>; renomeie ao importar:
      </P>
      <Code lang="tsx" code={`import { Map as MapIcon } from "icon-is/react/lucide"`} />
      <H2 id="acessibilidade">Acessibilidade</H2>
      <P>Sem <C>title</C> ou <C>aria-label</C>, o ícone é decorativo e fica escondido dos leitores de tela.</P>
      <Code lang="tsx" code={`<Heart title="Curtir" />`} />
      <H2 id="um-icone">Um ícone só</H2>
      <P>
        O módulo com todos os logos do theSVG é grande. Para não carregá-lo no modo de desenvolvimento, crie o componente a partir de um ícone:
      </P>
      <Code lang="tsx"
        code={`import { createIcon } from "icon-is/react"
import github from "icon-is/thesvg/color/github"

export const GitHub = createIcon(github, "GitHub")`}
      />
    </>
  )
}

function Cdn({ data }: Ctx) {
  const url = cdnUrl(data?.version ?? "0.1.0")
  return (
    <>
      <H2 id="usar">Usar</H2>
      <P>Coloque o script uma vez na página e use a tag <C>{"<icon-is>"}</C> onde quiser:</P>
      <Code lang="html"
        title="index.html"
        code={`<script type="module" src="${url}"></script>

<icon-is name="heart"></icon-is>
<icon-is name="home" set="heroicons" variant="solid" size="20"></icon-is>
<icon-is name="github" set="thesvg" variant="mono" title="GitHub"></icon-is>`}
      />
      <P>O script é pequeno, e o navegador baixa só os ícones que aparecem na página, uma vez cada.</P>
      <H2 id="atributos">Atributos</H2>
      <Table
        head={["Atributo", "O que faz", "Padrão"]}
        rows={[
          [<C>name</C>, "Nome do ícone.", "—"],
          [<C>set</C>, <><C>lucide</C>, <C>heroicons</C>, <C>tabler</C> ou <C>thesvg</C>.</>, <C>lucide</C>],
          [<C>variant</C>, <>Variante do conjunto (<A href={doc("variantes")}>ver lista</A>).</>, "a do conjunto"],
          [<C>size</C>, "Largura e altura.", <C>24</C>],
          [<C>stroke-width</C>, "Espessura do traço.", "a do ícone"],
          [<C>title</C>, "Texto para leitores de tela.", "—"],
        ]}
      />
      <P>Mudar um atributo por JavaScript atualiza o ícone. A tag precisa ser fechada: <C>{"<icon-is …/>"}</C> não funciona em HTML.</P>
      <H2 id="cor">Cor</H2>
      <P>O SVG fica dentro da tag e segue a cor do texto:</P>
      <Code lang="html" code={`<icon-is name="heart" style="color: crimson"></icon-is>`} />
      <H2 id="versao">Versão e nome errado</H2>
      <P>
        Mantenha a versão na URL, para a página não mudar sozinha. O unpkg também serve: <C>https://unpkg.com/icon-is@{data?.version ?? "0.1.0"}</C>.
        Um ícone que não existe deixa um aviso no console, e a tag fica vazia.
      </P>
      <Callout kind="warning" title="Depende da rede">
        Os ícones aparecem depois que o script carrega. Se o projeto usa Ruby ou tem um build JavaScript, prefira a gem ou o{" "}
        <A href={doc("javascript")}>pacote npm</A>, que não fazem pedidos extras.
      </Callout>
    </>
  )
}

function Api() {
  return (
    <>
      <H2 id="svg">IconIs.svg</H2>
      <P>
        <C>IconIs.svg(name, set: nil, variant: nil, size: nil, title: nil, **attrs) → String</C>
      </P>
      <P>Devolve o SVG. Aceita as mesmas opções do helper e levanta erro se o ícone não existir.</P>
      <Example id="api-svg" />
      <H2 id="consultas">Consultas</H2>
      <Table
        head={["Método", "Retorno"]}
        rows={[
          [<C>IconIs.sets</C>, "Símbolos dos conjuntos registrados."],
          [<C>IconIs.exists?(name, set: nil, variant: nil)</C>, <><C>true</C> ou <C>false</C>; nunca levanta erro.</>],
          [<C>IconIs.icons(set: nil, variant: nil)</C>, "Nomes disponíveis, em ordem alfabética."],
          [<C>IconIs.set(name)</C>, <>O conjunto (<C>IconIs::IconSet</C>); levanta <C>UnknownSet</C>.</>],
        ]}
      />
      <Example id="api-query" />
      <H3 id="icon-set">IconIs::IconSet</H3>
      <Example id="api-set" />
      <H2 id="configuracao">Configuração</H2>
      <Table
        head={["Método", "O que faz"]}
        rows={[
          [<C>IconIs.configure {"{ |c| … }"}</C>, <>Altera a configuração (<A href={doc("configuracao")}>opções</A>).</>],
          [<C>IconIs.config</C>, "A configuração atual."],
          [<C>IconIs.reset_config!</C>, "Volta aos padrões (útil em testes)."],
        ]}
      />
      <H2 id="helper">IconIs::Helper</H2>
      <P>
        <C>icon(name, **options) → ActiveSupport::SafeBuffer</C>. Incluído automaticamente nas views do Rails. Em outros lugares, faça{" "}
        <C>require "icon_is/helper"</C> e <C>include IconIs::Helper</C>.
      </P>
      <H2 id="erros">Erros</H2>
      <Table
        head={["Classe", "Quando"]}
        rows={[
          [<C>IconIs::Error</C>, "Base de todos os erros da gem."],
          [<C>IconIs::IconNotFound</C>, "Nome inexistente; a mensagem sugere o mais parecido."],
          [<C>IconIs::UnknownVariant</C>, "Variante que o conjunto não tem."],
          [<C>IconIs::UnknownSet</C>, "Conjunto não registrado."],
        ]}
      />
    </>
  )
}

function Conjuntos({ data }: Ctx) {
  const counts = new Map<string, number>()
  data?.icons.forEach((i) => counts.set(i.set, (counts.get(i.set) ?? 0) + 1))
  return (
    <>
      <Table
        head={["Conjunto", "set:", "Ícones", "Versão", "Licença"]}
        rows={
          data
            ? [...data.sets.values()].map((s) => [
                <A href={s.homepage ?? "#"}>{s.label}</A>,
                <C>:{s.id}</C>,
                formatNumber(counts.get(s.id) ?? 0),
                s.version,
                <A href={href(`icons/${s.id}/LICENSE`)}>{s.license}</A>,
              ])
            : [["Carregando…", "", "", "", ""]]
        }
      />
      <H2 id="lucide">Lucide</H2>
      <P>Traço de 2px, cantos arredondados, um único estilo. É o conjunto padrão da gem.</P>
      <Example id="sets-lucide" />
      <H2 id="heroicons">Heroicons</H2>
      <P>Feito pelos criadores do Tailwind CSS. Quatro variantes: outline, solid, mini (20px) e micro (16px).</P>
      <Example id="sets-heroicons" />
      <H2 id="tabler">Tabler</H2>
      <P>O maior dos três, com contorno e preenchido.</P>
      <Example id="sets-tabler" />
      <H2 id="thesvg">theSVG</H2>
      <P>
        Logos de marcas, em cor e em uma cor só. Veja <A href={doc("marcas")}>Logos de marcas</A>.
      </P>
      <Example id="brands-color" />
      <H2 id="licencas">Licenças</H2>
      <P>
        Os ícones mantêm as licenças dos autores, e os arquivos de licença vão junto na gem, em <C>{"icons/<conjunto>/LICENSE"}</C>. No
        theSVG, cada logo tem a sua licença, listada em <C>icons/thesvg/meta.json</C>. A gem em si é MIT.
      </P>
    </>
  )
}

function AtualizarIcones() {
  return (
    <>
      <Callout>Esta página é para quem mantém a gem. Quem só usa a gem recebe os ícones novos ao atualizar a versão.</Callout>
      <H2 id="versoes">Versões fixadas</H2>
      <P>As versões de cada conjunto ficam em <C>icons.yml</C>:</P>
      <Code lang="yaml"
        title="icons.yml"
        code={`lucide:
  package: lucide-static
  version: 1.94.0
  ...`}
      />
      <H2 id="sincronizar">Sincronizar</H2>
      <P>Mude a versão e rode:</P>
      <Code lang="shell" code="bundle exec rake icons:sync" />
      <P>O comando:</P>
      <UL>
        <li>baixa o pacote do npm;</li>
        <li>padroniza cada SVG (remove largura, altura, classes e comentários);</li>
        <li>transforma estilos inline em atributos e põe o nome do ícone na frente de cada <C>id</C>;</li>
        <li>recusa SVGs com script, eventos <C>on*</C>, imagens, links externos ou folhas de estilo;</li>
        <li>no theSVG, só aceita logos com licença da lista em <C>icons.yml</C>;</li>
        <li>regrava <C>{"icons/<conjunto>/"}</C> com o <C>manifest.json</C> e a licença;</li>
        <li>mostra quantos ícones entraram e saíram.</li>
      </UL>
      <Code lang="text" code={`lucide      2524 icons  (+0 / -0)
heroicons   1288 icons  (+0 / -0)
tabler      7095 icons  (+0 / -0)
thesvg     10000 icons  (+0 / -0)  317 ignorados (SVG inseguro)`} />
      <H2 id="site">O site</H2>
      <P>
        O site é gerado dos mesmos arquivos. Os exemplos desta documentação ficam em <C>site/examples.yml</C> e são renderizados pela
        própria gem: se um exemplo deixar de funcionar, o build do site falha.
      </P>
      <Code lang="shell" code={`bundle exec rake site:dev    # desenvolvimento
bundle exec rake site:build  # gera _site/`} />
    </>
  )
}

export const DOC_CONTENT: Record<string, (ctx: Ctx) => React.ReactNode> = {
  index: Introducao,
  instalacao: Instalacao,
  "uso-basico": UsoBasico,
  "tamanho-e-cor": TamanhoECor,
  variantes: Variantes,
  marcas: Marcas,
  acessibilidade: Acessibilidade,
  "classes-e-atributos": ClassesEAtributos,
  configuracao: Configuracao,
  "icone-inexistente": IconeInexistente,
  rails: Rails,
  "ruby-puro": RubyPuro,
  phlex: Phlex,
  "view-component": ViewComponent,
  javascript: JavaScript,
  react: ReactPage,
  cdn: Cdn,
  api: Api,
  conjuntos: Conjuntos,
  "atualizar-icones": AtualizarIcones,
}
