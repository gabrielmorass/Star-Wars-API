# 🌌 Codex Estelar

> **"Que a Força esteja com o seu código."**

Front-end em HTML, CSS e JavaScript puro (sem build) servido por **nginx**, com um **BFF em Node/Express** na frente da [SWAPI](https://swapi.info) e **Redis** como cache. Todo o ambiente sobe com Docker Compose, e a entrega contínua roda num **Jenkins containerizado**, configurado por código.

Projeto das disciplinas de Qualidade de Software (NP1) e Gerência de Configuração e Evolução de Software (NP2) do **Inatel**.

**Acesse o site:**
[Codex Estelar](https://codexestelar.netlify.app/)

---

## 🛠️ Como rodar o site

Há duas formas. **A primeira é a recomendada** — e a única que sobe o projeto inteiro.

### Opção 1 — Ambiente completo com Docker

Quatro containers: site, BFF, cache e servidor de integração contínua.

```bash
cp .env.example .env     # copie e preencha; o .env nunca é versionado
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

Pronto. O site fica em **http://localhost:8080**. Os detalhes estão em [🐳 Ambiente com Docker](#-ambiente-com-docker), logo abaixo.

### Opção 2 — Só o front, com servidor estático

Serve para mexer em CSS e layout sem subir nada. Como `js/main.js` usa ES Modules (`import`/`export`), abrir `index.html` com duplo-clique (`file://`) é bloqueado pelo navegador — é preciso um servidor:

```bash
python3 -m http.server 8080      # ou
npx http-server . -p 8080
```

> **Atenção:** nesta opção as telas de **Personagens**, **Filmes** e **Espécies** não carregam. Elas buscam dados pelo BFF (`/api`) e precisam do nginx do container `web` ou de um proxy equivalente, como o servidor de testes. Planetas e Naves e Veículos continuam chamando a SWAPI diretamente.

---

## 🪐 Funcionalidades

- **Sistema planetário** — mapa da galáxia navegável (clique, setas ou busca com autocomplete) com clima, população, espécies presentes e filmes de cada planeta. A ilustração do planeta no painel é gerada em canvas a partir do `terrain` (que decide o tipo: ecumenópole, vulcânico, gigante gasoso, oceânico, árido, gelado, pantanoso, temperado ou rochoso) e do `climate` (que só ajusta o tom e a cor da atmosfera) — é interpretação visual, não imagem de referência
- **Personagens** — grade de 6 colunas com foto, espécie (cor da borda por espécie) e ano de nascimento; busca combinada com filtros de espécie e de filme e ordenação por nome, altura ou nascimento. Alterna entre **grade** e **linha do tempo** (eixo em escala por trechos, empilhamento em colunas de até 6 com leque "+N", faixa separada para quem não tem ano). O modal traz ficha técnica, régua de altura, medidor de massa, aparições com o crawl do filme no hover, naves pilotadas e conexões por planeta e por espécie, navegável com ← → entre os personagens da lista filtrada
- **Filmes** — os 6 episódios como pôsteres 2:3 com arte procedural em SVG por episódio (desenhada no projeto, sem imagem externa), numeral romano, rodapé com contagem de personagens/planetas/naves e as duas primeiras linhas da abertura no hover. Ordenação por lançamento ou cronológica (com animação FLIP) e barra de cronologia galáctica clicável. O modal traz abas: **Abertura** (o crawl em perspectiva, com pausar/reiniciar/tela cheia), **Elenco**, **Planetas**, **Naves e Veículos** e **Espécies**, todas resolvidas sob demanda e com atalho para as outras telas
- **Naves e Veículos** — abas Naves/Veículos, busca, filtro por classe (pills geradas do dado) e ordenação com FLIP; cada card tem a silhueta SVG da classe. O painel traz um **hangar 3D** (Three.js carregado sob demanda, modelo montado com primitivas por classe, arraste para girar; sem WebGL cai na silhueta), medidores em arco normalizados pelo teto da categoria (escala log nas métricas de cauda longa), régua de tamanho, radar de 5 eixos, pilotos e aparições. **Comparar** põe duas naves lado a lado, com painel de **escala real** (as duas silhuetas no mesmo fator de metros, lupa quando a razão passa de 500:1) e tabela de quem vence em cada métrica
- **Espécies** — grade com o glifo da classificação (8 desenhos: mamífero, réptil, anfíbio, insectoide, gastrópode, artificial, senciente, sem classificação) e uma faixa com as cores de pele, cabelo e olhos de cada espécie; busca, filtro por classificação e ordenação por nome, altura ou longevidade. O painel traz réguas de **altura** (linear até 3 m) e **longevidade** (log, de 50 a 1.000 anos) sempre com a marca do humano como referência, as cores como amostras, o planeta natal, os membros conhecidos e as aparições — os três últimos levam à tela correspondente

---

## 🗂️ Estrutura

```
index.html
css/style.css              # tokens de design e estilos
js/
  main.js                  # roteamento entre views e inicialização
  config.js                # chave pública do TMDB (ver "Pôster oficial via TMDB")
  core/
    api.js                 # fetchJSON/BASE_URL + utilitários usados por mais de uma feature (getPlanetName)
    dom.js                 # estados genéricos de UI (carregando / erro)
    nav-intent.js          # abrir outra view já com um item selecionado (uso único)
    saga.js                # anos da cronologia por episódio (inferência da equipe — ver abaixo)
    vocabulario.js         # dicionários pt-BR dos valores da SWAPI (ver "Idioma")
  features/
    hub/view.js
    planets/{api,view}.js
    planets/planet-art.js  # planeta procedural em canvas (terrain → textura, climate → tom)
    people/{api,view}.js
    people/avatar.js       # cache de retratos + avatar de iniciais, compartilhado entre telas
    films/{api,view}.js
    films/poster-art.js    # arte de pôster por episódio, em SVG
    films/tmdb.js          # pôster oficial via TMDB, só de fundo no cabeçalho do modal
    vehicles/{api,view}.js
    vehicles/silhuetas.js  # silhueta SVG por classe, com viewBox próprio
    vehicles/hud.js        # medidores em arco, régua log, radar e tabela de vitórias
    vehicles/escala-real.js# as duas naves da comparação no mesmo fator de metros
    vehicles/hangar.js     # hangar 3D (Three.js r128 sob demanda, modelos por primitivas)
    species/{api,view}.js
    species/glifos.js      # glifo por classificação + nome de cor → valor CSS
  fx/
    loop.js                # laço de animação único — todo efeito se inscreve aqui
    decor.js               # fundo decorativo + parallax
    toggle.js              # switch Lado da Luz / Lado Sombrio
src/data/planets-map.json  # região + coordenadas x/y de cada planeta (dado da equipe, não da SWAPI)
public/favicon.svg
api/                       # BFF Node/Express da NP2 — ver README próprio
  src/                     # rotas, cliente SWAPI, cache e tradução pt-BR
  tests/                   # testes do BFF (Jest + Supertest + Nock)
  jest.config.js           # cobertura mínima de 90% e relatórios
scripts/ci/testes.sh       # etapa de testes do BFF chamada pelo Jenkins
cypress-project/           # testes de interface (Cypress + BDD/Gherkin) — ver README próprio
api-testing/               # testes de API (Postman + Newman) — ver README próprio
performance-testing/       # testes de carga, bônus (k6) — ver README próprio
docs-local/                # notas internas do grupo (não versionadas — ver .gitignore)
```

---

## 🐳 Ambiente com Docker

Quatro containers numa rede só (`codex-net`). A topologia completa, com todas as variáveis e os problemas conhecidos, está em **[INFRA.md](INFRA.md)**.

| Serviço | O que é | Porta no host |
|---|---|---|
| `web` | nginx servindo o front e encaminhando `/api` para a api | **8080** |
| `api` | BFF em Node/Express sobre a SWAPI | 3000 |
| `redis` | cache das respostas da SWAPI | interno |
| `jenkins` | servidor de integração contínua | **8081** |

### Antes de subir

Você precisa de **Docker** e do plugin **Docker Compose v2** (`docker compose version`).

```bash
cp .env.example .env
```

O `.env.example` documenta cada variável e **não contém segredo nenhum** — ele é o contrato de configuração do projeto, e é versionado de propósito. O `.env`, com os valores reais, nunca é commitado.

Para só abrir o site, os padrões bastam. Duas variáveis merecem atenção:

- **`DOCKER_GID`** — o GID do grupo dono de `/var/run/docker.sock` **na sua máquina**. É o que permite ao Jenkins construir imagens. No Docker Desktop (Windows e macOS) costuma ser `0`; no Linux, descubra com `stat -c '%g' /var/run/docker.sock`. **Não copie esse valor de outra pessoa.**
- **`EMAIL_DESTINATARIO` e `SMTP_*`** — só para a notificação do pipeline. Sem elas, todo o resto funciona.

### Subir, conferir e derrubar

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build  # sobe os quatro com a api local
docker compose ps                   # os quatro devem ficar "healthy"
docker compose logs -f api          # acompanha um serviço
docker compose down                 # derruba, PRESERVANDO os volumes
```

O Jenkins é o mais lento: leva cerca de 90 segundos para ficar `healthy`.

Confira que o caminho completo funciona — a chamada abaixo sai do host, passa pelo nginx e chega na api:

```bash
curl http://localhost:8080/api/health
# {"status":"ok","versao":"1.0.0","cache":"conectado"}
```

O campo `cache` diz se o Redis está acessível. Com ele fora, a resposta vira `"indisponivel"` e **a api continua respondendo 200**: o cache tem degradação graciosa, e as rotas seguem buscando na SWAPI. O Hub mostra esse mesmo estado numa pastilha colorida.

### Jenkins

Abra **http://localhost:8081** e entre com o `JENKINS_ADMIN_ID` e a `JENKINS_ADMIN_PASSWORD` do seu `.env`.

O job **codex-estelar-np2** já está criado. Ninguém o configurou pela interface: ele nasce do `jenkins/casc.yaml` no boot do container, junto com o usuário, as credenciais e as variáveis globais. Apague o container e o volume, suba de novo, e ele volta igual.

### Volumes

```bash
docker compose config --volumes   # nomes declarados
docker volume ls                   # nomes reais na máquina
```

Dois volumes preservam estado entre reinícios: **`codex_jenkins_home`** (jobs, histórico de builds e artefatos) e **`redis_data`** (o cache). O primeiro tem nome fixo no `docker-compose.yml`, de propósito, para que trocar o nome do projeto não crie um volume novo e apague o histórico; o segundo recebe o prefixo do projeto e aparece como `star-wars-api_redis_data`. O `docker compose down` mantém os dois; **`docker compose down -v` apaga tudo**, inclusive o histórico do Jenkins.

### Imagem publicada

A imagem da api é publicada pelo pipeline em **[p4rzivalrace/codex-estelar-api](https://hub.docker.com/r/p4rzivalrace/codex-estelar-api)**, repositório público:

```bash
docker pull p4rzivalrace/codex-estelar-api:latest
```

Cada build publica três tags: o número do build, o SHA curto do commit e `latest`. As duas primeiras são imutáveis e dizem exatamente qual código está dentro; `latest` é só um ponteiro de conveniência.

### Problemas conhecidos

| Sintoma | Causa e solução |
|---|---|
| `additional privileges requested: pass "--allow=fs.read=..."` durante o build | Acontece no **Git Bash** no Windows. Rode o `docker compose` pelo **PowerShell** ou pelo CMD. |
| O Jenkins não consegue rodar `docker` | `DOCKER_GID` errado no `.env`. Corrija e recrie: `docker compose up -d --build jenkins`. |
| Porta 8080 ou 8081 ocupada | Ajuste `WEB_PORT` no `.env`, ou a porta do Jenkins no `docker-compose.yml`. |
| `bad interpreter` ao rodar um `.sh` | Arquivo com quebra de linha do Windows. O `.gitattributes` força LF; rode `git add --renormalize .` |

Mais casos, incluindo os do pipeline, em [INFRA.md](INFRA.md) e [jenkins/README.md](jenkins/README.md).

---
## 🧪 Como rodar os testes

Este projeto tem quatro suítes de teste independentes, cada uma com seu
próprio README:

- **[cypress-project/](cypress-project/README.md)** — testes de interface (Cypress 16, BDD/Gherkin, Page Object Model) — 67 cenários, incluindo quatro com dados simulados para a apresentação de Espécies, um com o BFF real e um de falha HTTP sem acesso direto à SWAPI
- **[api-testing/](api-testing/README.md)** — testes de API (Postman/Newman) contra a SWAPI — 29 requisições
- **[api/](api/README.md)** — testes unitários e de integração do BFF (Jest, Supertest e Nock), com SWAPI e Redis simulados e cobertura mínima de 90% em cada métrica global
- **[performance-testing/](performance-testing/README.md)** — testes de carga (k6), bônus — 2 cenários

No pipeline, o estágio **Testes unitários** executa
[`scripts/ci/testes.sh`](scripts/ci/testes.sh). A etapa falha quando há
testes reprovados, cobertura abaixo de 90% ou ausência dos relatórios
esperados. O [Jenkinsfile](Jenkinsfile) está configurado para publicar os
resultados JUnit e a cobertura HTML. O escopo medido, os caminhos dos
relatórios e a execução local estão em [api/TESTES.md](api/TESTES.md).

Resumo rápido (execute cada comando a partir da raiz do repositório):

```bash
# Testes de interface (Node.js compatível com Cypress 16; BFF já rodando na porta 3000)
cd cypress-project && npm install && npm test

# Testes de API externa (SWAPI)
cd api-testing && npm install && npm test

# Testes do BFF (NP2 — requer Node.js 20 ou superior)
cd api && npm ci && npm test

# Testes de performance (bônus — requer k6 instalado à parte, ver README da pasta)
cd performance-testing && k6 run swapi-load.js
```

---

## 📊 Decisões de dados (importante para o Plano de Testes)

A SWAPI (`https://swapi.info/api`) cobre apenas os Episódios I–VI e tem limitações que afetam a aplicação:

1. **Não existe campo `species` no planeta.** A lista de "espécies presentes" em cada planeta é **derivada em tempo real** (`js/features/planets/api.js`): buscamos cada morador (`residents`) do planeta e agregamos as espécies encontradas.
2. **Não existe recurso de "eventos".** Usamos a lista de `films` de cada planeta como proxy de "principais acontecimentos".
3. **Não há busca/filtro server-side.** Todas as buscas do site (Personagens, Filmes, Naves e Veículos, Espécies) filtram a lista completa no cliente — a API ignora parâmetros de busca (`?search=`).

4. **A SWAPI não tem coordenadas nem região galáctica.** O mapa da galáxia da tela "Sistema
   planetário" usa `src/data/planets-map.json`, um arquivo **montado pela equipe**, com um registro
   por planeta contendo `name`, `region`, `x` e `y` (x/y em porcentagem do mapa, de 0 a 100).
   O merge com a SWAPI é feito pelo campo `name`.

   - As **regiões** (Deep Core, Core, Colonies, Inner Rim, Expansion Region, Mid Rim, Outer Rim e
     Unknown Regions) seguem a divisão clássica da galáxia no material da franquia; quando a fonte
     é ambígua ou o planeta é obscuro, a escolha foi da equipe.
   - As **coordenadas x/y** são posições de diagramação, escolhidas para o desenho ficar legível.
     Não representam distância, escala nem posição astronômica real.

   Ou seja: **nada disso vem da API** — é inferência da equipe para fins de visualização, e não deve
   ser usado como dado de referência nem como base para asserções de teste sobre a SWAPI. Os únicos
   dados de planeta vindos da API continuam sendo os exibidos no painel de detalhes (clima, terreno,
   população, espécies e aparições).

5. **A SWAPI não traz o ano interno de cada filme.** O recurso `films` só tem `release_date`
   (a estreia no nosso mundo), não o ano da cronologia da saga. Os marcadores da **linha do tempo**
   da tela Personagens usam anos **escolhidos pela equipe**, na contagem relativa à Batalha de Yavin:
   Ep. I 32BBY, Ep. II 22BBY, Ep. III 19BBY, Ep. IV 0BBY, Ep. V 3ABY e Ep. VI 4ABY. Estão em
   `ANOS_FILMES`, em `js/core/saga.js`.

   O eixo em si também é escolha de diagramação, e não é linear. Dos 82 personagens, 43 têm
   `birth_year` e 39 vêm com `"unknown"` (esses ficam na faixa "Desconhecido", fora do eixo).
   Dos 43 datados, 40 nasceram depois de 120BBY e só três antes — Yoda (896BBY), Jabba (600BBY)
   e Chewbacca (200BBY). Num eixo linear de 900 anos, esses 40 viravam um borrão no canto, então:

   - a linha do tempo **abre em "foco"**, com o eixo indo de 120BBY a 10ABY;
   - o botão **"Ver tudo"** mostra desde 900BBY numa **escala por trechos**: 900BBY–120BBY ocupa
     15% da largura e 120BBY–10ABY os outros 85%, com um zigue-zague no ponto em que a escala muda.

   Os mesmos anos posicionam os pontos da **barra de cronologia galáctica** da tela Filmes (eixo de
   40BBY a 10ABY) e aparecem como pílula "Saga:" no modal de cada filme. Para não divergirem, os
   dois lugares leem a mesma tabela, em `js/core/saga.js`.

   O único dado de cronologia que vem da API é o `birth_year`; o recorte, a proporção 15/85 e o
   ponto de corte em 120BBY são decisões de visualização.

   Como nos demais itens: **isso é inferência da equipe**, não deve embasar asserção de teste
   sobre a SWAPI.

6. **A lista `people` de cada espécie é parcial.** `species/1` (Human) traz 4 personagens, mas 36
   dos 82 personagens são humanos — a SWAPI deixa o campo `species` de 32 deles **vazio** (ver item
   sobre Personagens). Por isso a seção "Membros conhecidos" da tela Espécies não usa `species.people`:
   ela é derivada da lista de personagens (todo mundo cujo `species` aponta para a espécie, mais os
   de `species` vazio quando a espécie é Human), unida à lista da API. As referências das réguas
   (humano com 1,80 m e 120 anos) vêm do próprio registro `species/1`.

Esses pontos constam explicitamente no Plano de Testes (seção de Riscos e Limitações), já que são inferências e limitações conhecidas, não falhas da aplicação.

---

## 🌐 Idioma

A interface é em português e a SWAPI devolve tudo em inglês. A regra que
resolve o encontro dos dois, em uma linha:

> **Nome próprio fica em inglês. Valor de atributo é traduzido.**

`Luke Skywalker`, `Tatooine`, `Millennium Falcon` e `Shyriiwook` são nomes:
traduzir descaracteriza o dado e quebraria a busca, que casa pelo texto que a
API devolve (e é isso que os testes afirmam). Já `arid`, `male`, `gastropod` e
`bogs` não são nomes — são vocabulário controlado, com uma dúzia de valores
possíveis, e aparecem colados a rótulos em português ("Clima", "Classificação").
Esses passam por `traduzir()`.

Os dicionários locais ficam em `js/core/vocabulario.js`, compartilhados pelas views:

| Campo | Dicionário | Onde aparece |
|---|---|---|
| `gender`, `hair_color`, `eye_color`, `skin_color` | `GENERO`, `CORES` | modal de Personagens |
| `climate` | `CLIMA` | card do planeta e tooltip do mapa |
| `terrain` | `TERRENO` | card do planeta |
| `classification`, `designation` | `CLASSIFICACAO`, `DESIGNACAO` | grade e detalhe de Espécies |
| `language` | `normalizarLingua()` | grade e detalhe de Espécies |

Na tela de **Espécies**, a chamada `/api/species?idioma=pt-BR` solicita a
tradução ao BFF, implementada em `api/src/domain/traduzir.js`. A interface
prioriza os textos `ptBR` recebidos e usa os dicionários locais quando esse
campo não existe. O planeta natal também é consultado pelo BFF, preservando
as URLs originais dos dados para filtros e cruzamentos.

Três detalhes que valem registro:

- `traduzir()` aceita valor composto (`"mountains, grasslands"`, `"green-tan"`),
  traduzindo peça por peça, e **devolve como veio o que não conhece** — um valor
  novo na API aparece em inglês, mas aparece, em vez de sumir.
- A SWAPI mistura singular e plural para a mesma coisa (`desert`/`deserts`,
  `mammal`/`mammals`) e tem erros de digitação (`artic` sem o primeiro "c",
  `Galatic Basic`). As duas grafias entram no dicionário apontando para a mesma
  saída, então isso não vaza para a tela.
- Nome de língua é nome próprio e não se traduz; `normalizarLingua()` só unifica
  as três grafias de `Galactic Basic` e arruma a caixa alta.

**O que continua em inglês, e por quê:** o `opening_crawl` é o texto do filme
vindo da API (e há teste travando o conteúdo integral no DOM — traduzir seria
inventar dado); títulos de filme, nomes de pessoa, planeta e nave são nomes. O
card do crawl ("Episode IV / A NEW HOPE") é inglês de propósito: ele reproduz o
cartão do filme, então o bloco fica coerente em vez de misturar as duas línguas
numa linha só.

---

## 🎬 Pôster oficial via TMDB

O cabeçalho do modal de Filmes pode usar o pôster oficial do filme como fundo
(desfocado, sob um véu preto de 60%). Esses dados vêm **via TMDB** — o site não
é endossado nem certificado pelo TMDB.

A chave fica em `js/config.js`:

```js
export const TMDB_API_KEY = "";   // cole aqui a sua chave v3
```

Duas coisas importantes:

- **É chave pública de front.** O arquivo é servido ao navegador como qualquer
  outro `.js`, então o que está nele é visível para quem abrir o DevTools. A
  chave v3 do TMDB é justamente do tipo que se usa em cliente. Nada de segredo
  de servidor entra aqui.
- **É opcional.** Com a chave vazia, a busca nem é disparada. Sem rede, sem
  resultado ou com erro na resposta, o `fetch` falha em silêncio e o cabeçalho
  fica com o visual padrão. Nenhum teste depende do pôster.

A grade continua com a arte procedural em SVG (`films/poster-art.js`) —
o TMDB só entra no fundo do cabeçalho. O resultado é guardado em
`sessionStorage` (`codex-estelar:tmdb-poster`), então reabrir o mesmo filme na
mesma sessão não gasta requisição.

---

## 🎖️ Créditos

- **Switch "Lado da Luz / Lado Sombrio"** — arte SVG e coreografia das animações são do pen
  [*Star Wars Toggle*](https://codepen.io/kasperdebruyne), de **Kasper De Bruyne**, sob licença **MIT**.
  No Codex Estelar o código foi portado de TweenMax/TimelineMax para a sintaxe do **GSAP 3**,
  reduzido a ~96px, encapsulado num `<button>` acessível (`role="switch"`) e ligado ao tema do site
  (`js/fx/toggle.js`).
- **Ícones** — [Lucide](https://lucide.dev) (licença ISC), embutidos inline em `js/features/hub/view.js`
  para o projeto seguir sem build nem dependência de CDN em tempo de execução.
- **Fontes Poppins, Inter e Pathway Gothic One** — Google Fonts (Open Font License). A Pathway
  Gothic One é usada no crawl da aba Abertura e no tooltip com o texto de abertura dos filmes.
- **Arte dos pôsteres de Filmes** — desenhada pela equipe em SVG (`js/features/films/poster-art.js`).
  O repositório não guarda nenhuma imagem de pôster oficial: cada episódio é só uma leitura da paleta
  e do cenário dominante do filme. A única imagem oficial que o site pode exibir é a do TMDB, buscada
  em tempo de execução e só como fundo do cabeçalho do modal (ver a seção acima).
- **Dados** — [SWAPI](https://swapi.info), API pública e não oficial.
- **Pôsteres oficiais (fundo do cabeçalho do modal de Filmes)** — dados **via TMDB**
  ([The Movie Database](https://www.themoviedb.org)). Este produto usa a API do TMDB,
  mas não é endossado nem certificado pelo TMDB. Uso opcional, ver a seção acima.
- **GSAP 3 + MorphSVGPlugin** — GreenSock, carregados via cdnjs (plugins liberados a partir da versão 3.13).

> *Star Wars* e seus elementos visuais são marcas da Lucasfilm/Disney. Este é um trabalho
> acadêmico, sem fins comerciais; a licença MIT citada cobre o código dos pens, não as marcas.

---

## 🤖 Uso de IA

Este projeto teve apoio de IA nas duas etapas: **Claude (Anthropic), via Claude Code e chat**, na NP1 e na NP2, e **Codex (OpenAI)** na NP2. Esta seção está dividida por etapa.

Na **NP1 (aplicação e testes)**: geração do código-base do front-end, reorganização do código por funcionalidade, correção de um problema de performance no Sistema Planetário, criação das três suítes de teste automatizado (Cypress/BDD para interface, Postman/Newman para API, k6 para performance) e apoio na documentação do projeto (relatório interno de progresso e Plano de Testes).

Na **NP2 (DevOps)**: containerização da aplicação, pipeline do Jenkins declarado como código, scripts de integração contínua, orquestração dos containers com Docker Compose, testes do BFF, verificação de cobertura mínima de 90%, geração de relatórios para o Jenkins, rotas de Espécies, tradução pt-BR no servidor, adaptação da interface e documentação dessas entregas.

O uso foi transparente e supervisionado nas duas: todo código e documento gerado foi revisado, testado e ajustado pelo grupo antes de ser integrado ao projeto. Conforme o enunciado de cada etapa (item 11 na NP1, item 12 na NP2), isso é declarado aqui e o grupo domina o funcionamento de cada arquivo.

### Modelos e ferramentas utilizados

- **Claude (Anthropic):** via **Claude Code** e pelo chat em **claude.ai**, conforme os relatos dos integrantes.
- **Codex (OpenAI):** apoio à implementação, revisão e documentação na NP2.

### Dinâmica de uso

O apoio foi solicitado individualmente, em conversas por chat e em
assistentes de programação, para implementar código, revisar configurações,
executar e analisar testes e atualizar a documentação. As alterações foram
integradas por commits e Pull Requests. Os relatos abaixo descrevem os
pedidos e os resultados aceitos, ajustados ou recusados; o uso de IA não
substitui o entendimento do código e das decisões pelo grupo.

### Exemplos reais de prompts utilizados — NP1 (aplicação e testes)

**Gabriel Morass**

**Prompt 1: Redesenho do Sistema Planetário**
> "nao gostei da pagina de sistema planetario, ta muito feio, gostaria de algo mais interativo, algo que voce passe setas pro lado para mudar de planeta"

Aceita com ajustes: a IA reformulou a tela de Planetas para um mapa/carrossel navegável (clique, setas, busca com autocomplete); o redesenho visual completo (regiões, coordenadas, arte procedural) veio depois, feito por outro integrante em PR próprio.

**Prompt 2: Otimização de performance**
> "merge feito, agora preciso otimizar o projeto, ele está muito lagado"

Aceita: a IA identificou e corrigiu os gargalos de performance introduzidos pela nova tela do Sistema Planetário (cache por planeta, guarda contra respostas fora de ordem, debounce na busca).

**Prompt 3: Reorganização do código por funcionalidade e contexto**
> "vamos melhorar a organização do projeto, ao invés de 3 arquivos .js, vamos separar por funcionalidades, deixando a pasta o mais organizada possível."

Aceita: a IA reestruturou `js/api.js`/`js/render.js`/`js/main.js` em `js/core/` (utilitários compartilhados) e `js/features/<view>/{api,view}.js`, sem alterar nenhum comportamento da aplicação.

**Prompt 4: Ampliação da suíte além do mínimo exigido**
> "Conversei com o professor, e podemos fazer mais que 20 casos de teste, e queremos fazer tanto teste de API quanto de interface gráfica"

Aceita: a IA ajustou o plano de testes para cobrir UI e API sem se limitar a 20 casos, resultando nos 53+ casos atuais.

**Prompt 5: Padronização e rastreabilidade dos casos de teste**
> "quantos testes temos no total até agora? e a renomeação deve ser TC-001 [...], de acordo com a descrição."

Aceita: a IA levantou a contagem total e renomeou os cenários Gherkin e requests Newman com o prefixo `TC-XXX —` correspondente à descrição de cada um, criando rastreabilidade direta com o Plano de Testes.

**Prompt 6: Como visualizar os relatórios de teste de execução**
> "me ensine a visualizar o deploy dos resultados nos sites que o cypress e o outro geram"

Aceita: a IA esclareceu que os relatórios são páginas HTML geradas localmente a cada execução (Cypress/mochawesome, Newman/htmlextra, k6-reporter), não um deploy on-line, e explicou como abri-los.

**Eduardo Bertozzi**

*Os prompts 1 a 4 são trechos literais das conversas no Claude Code (cortados com [...] onde eram longos); os prompts 5 e 6 são reconstruídos a partir do que foi pedido, refletindo o conteúdo e a intenção, não a redação literal. Fui responsável pelas views Sistema Planetário, Personagens, Filmes, Naves e Veículos e Espécies, pela intro de hiperespaço e pelos casos TC-021 a TC-038, TC-056 a TC-067 (interface) e TC-068 (API).*

**Prompt 1: Direção visual com os seletores dos testes como regra fixa**
> "O redesign anterior ficou limpo demais, parece dashboard corporativo. Quero o OPOSTO: o Codex Estelar tem que dar sensação de 'uau', cinematográfico [...] REGRAS OBRIGATÓRIAS (tem suíte Cypress dependendo disso): [...] NUNCA remove nem renomeia id, classe, data-nav/data-tab, nem muda texto de mensagem. Lista antes os seletores usados em cypress-project/cypress/pages/*.js e trata como intocáveis. [...] Ao final de cada etapa roda os testes [...] Quebrou, corrige o CSS, não o teste."

Aceita: a IA levantou os seletores e mensagens que os Page Objects usam e tratou a lista como contrato durante todo o redesign (fundo de estrelas, hiperespaço, tema Lado da Luz / Lado Sombrio). A regra "quebrou, corrige o CSS, não o teste" foi mantida em todas as etapas seguintes.

**Prompt 2: Verificação antes da continuação e documentação de dado inferido**
> "Antes de continuar: 1. Roda npm run test:bdd e me mostra o resultado completo. 2. Me diz de onde vieram as coordenadas e regiões do mapa (arquivo e fonte). Se foi hardcoded, adiciona uma seção no README explicando que é inferência da equipe, não dado da SWAPI. 3. O painel de detalhe do planeta (#planet-card com h3 nome, clima, população, espécies, filmes) continua existindo e atualiza ao navegar com as setas [...]? Se não, restaura ele [...] sem mudar os ids."

Aceita: a suíte foi executada e o resultado mostrado; as coordenadas e regiões do mapa da galáxia eram inferência, e a IA documentou isso na seção "Decisões de dados" deste README; o painel `#planet-card` foi mantido com os mesmos ids.

**Prompt 3: View Personagens com os pontos de teste definidos no pedido**
> "Melhorar a view Personagens. Regras de sempre: mantém .person-card, .modal-person, #modal-species, #modal-homeworld, .modal-close, #people-search e a mensagem 'Nenhum personagem encontrado.' intocáveis; testes ao final. [...] Barra superior da view: busca (mesmo #people-search) + filtros em pills: 'Todos', 'Humanos', 'Droides', 'Outras espécies', e um select de filme [...] Filtros combinam com a busca. Contador '82 personagens' que atualiza."

Aceita com ajustes: a IA implementou grade, filtros, linha do tempo e modal. Os filtros e o contador descritos aqui viraram depois os casos TC-021 a TC-028 (linha do tempo, ordenação e modal) e serviram de base para os TC-046 a TC-051 de filtros, escritos por outra integrante.

**Prompt 4: View Filmes com um invariante que o teste verifica**
> "Refazer a view Filmes. Regras de sempre: #films-search, #films-grid .info-card, .modal-film, .film-crawl e a mensagem 'Nenhum filme encontrado.' intocáveis; o texto completo do opening_crawl deve estar sempre presente no DOM dentro de .film-crawl (teste verifica conteúdo); testes ao final. [...] Barra de cronologia galáctica acima da grade [...] (anos: I 32BBY, II 22BBY, III 19BBY, IV 0, V 3ABY, VI 4ABY; documentar como inferência)."

Aceita: o texto de abertura fica sempre no DOM, independente da aba ou da animação, e isso virou os casos TC-029 a TC-031. Os anos da cronologia foram documentados como inferência da equipe na seção "Decisões de dados".

**Prompt 5: Testes das views novas em PR separado, com rastreabilidade**
> "Os cenários que escrevemos durante o desenvolvimento das views não entraram no PR do código. Abre um PR só com os testes, separado do PR das views, e explica o que cada arquivo `.feature`, cada step e cada Page Object cobre."

Aceita: a IA separou os cenários (TC-021 a TC-038: linha do tempo, ordenação e modal de Personagens; modal, abas, crawl, pôsteres e cronologia de Filmes) em um PR próprio, com a descrição de cada arquivo. Separar código e teste em PRs diferentes deixou a revisão de cada um independente.

**Prompt 6: Levantamento de lacunas de cobertura em Personagens e Filmes**
> "Faz um levantamento de cobertura da minha parte (Personagens e Filmes): o que os cenários atuais já verificam, o que ainda não está coberto e quais casos valeria adicionar, sem entrar nas telas dos outros integrantes (Naves e Veículos, Espécies)."

Aceita com ajustes: a IA listou os casos existentes por tela e apontou as lacunas (fechar o modal por botão e por Esc, setas do teclado, atalho para o planeta natal, abas Naves e Espécies do filme, o vínculo Filmes → Personagens e o caso de API do humano sem espécie). Revisei a lista, aprovei os casos e eles viraram os TC-056 a TC-068. Um deles (TC-066) apareceu intermitente na primeira execução e foi corrigido no Page Object antes do commit, sem afrouxar a asserção.

**Autoria do código:** o código das views, dos efeitos visuais, dos cenários Gherkin, dos steps, dos Page Objects e da requisição de API foi escrito com apoio da IA (Claude) a partir das especificações acima; a direção visual, a regra dos seletores intocáveis, a escolha de quais lacunas cobrir e a revisão de cada tela no navegador foram feitas por mim.

**Como foi a validação:** a suíte BDD (`npm run test:bdd`, com o site servido em `localhost:8080`) rodou ao final de cada etapa de desenvolvimento e antes de cada commit; a coleção de API rodou com `npm test` em `api-testing/`. Nenhum teste foi alterado para passar: quando algo quebrou, a correção foi no CSS ou no código da view.

**Daniele Letícia**

*As perguntas abaixo são reconstruídas a partir do que foi perguntado à IA (Claude, via Claude Code e via chat) e refletem o conteúdo e a intenção, não a redação literal.*

**Prompt 1: Como funciona a estrutura em três etapas e o Gherkin**
> "como funciona essa divisão em três etapas (feature, steps e page object) e como o gherkin liga o cenário ao código do cypress?"

Aceita: a IA explicou a divisão de responsabilidades entre as camadas e deu um exemplo da estrutura Dado/Quando/Então (`Given`/`When`/`Then`), usado como referência para escrever os cenários.

**Prompt 2: Como funciona o Cypress de forma geral**
> "como funciona o cypress de maneira geral?"

Aceita: usada como base de estudo antes de escrever os testes.

**Prompt 3: Levantamento de lacunas de cobertura**
> "rodei os testes e li o código, quais partes do projeto ainda não foram testadas?"

Aceita com ajustes: a análise apontou os filtros de espécie e de filme e a ausência de buscas inoportunas em Personagens, que originaram os TC-046 a TC-051 e TC-069 a TC-074.

**Prompt 4: Casos inválidos e valores limite na API**
> "que casos inválidos dá para testar na API da SWAPI?"

Aceita: a IA propôs IDs inexistentes (`9999`) e valores limite (`0`, `-1`, `1abc`), que viraram os TC-075 a TC-080.

**Prompt 5: Descrição dos Pull Requests**
Pedi ajuda à IA para escrever as descrições dos pull requests dos meus testes (filtros de Personagens, buscas inoportunas e IDs inválidos na API).

Aceita com ajustes: usei a estrutura sugerida como base e ajustei o texto para refletir o que cada PR realmente continha.

**Prompt 6: Correção de um teste que falhou**
Durante a escrita dos cenários de filtros de Personagens (TC-046 a TC-051), um dos testes falhou na execução e pedi ajuda à IA para entender a falha e corrigi-lo.

Aceita: após a correção, reexecutei o teste até passar.

**Matheus Rangel**

**Prompt 1: Inferência Inicial**
> Given the context in the file above and the tests already generated, act as a Product Owner and give me a roadmap analysing which criteria weren't already satisfied and which surface wasn't already tested and what could be developed in order to further develop the project if needed.

**Aceita:** após a análise e leitura do estado atual do projeto iniciei os testes.

**Prompt 2: Revisão**
> Given the new tests developed analyse it against the old ones, analysing the full project scope and tests coverage compliance.

**Aceita:** após análise e sugestão de melhoria, o código foi modificado a fim de melhorar a aderência ao escopo.

**Prompt 3: Deploy**
> Given the current state of the project help me plan it in order to deploy it on a public URL

**Aceita:** Depois da sugestão, o projeto foi preparado para o deploy em URL pública.

**Autoria do código:** o código dos cenários, dos steps e dos requests foi escrito com apoio da IA (Claude), a partir das sugestões e exemplos descritos acima; a execução, a revisão e a integração ao repositório foram feitas por mim.

**Como foi a validação:** todos os casos foram executados tanto no terminal (`npm test`) quanto na interface do Cypress, e só foram enviados após passarem.

**Samile**

*Os prompts abaixo são reconstruídos a partir de uma conversa longa (chat), refletindo o conteúdo técnico exato de cada pedido.*

**Prompt 1: Cobertura de navegação do Hub**
> "Cria um caso de teste pra navegação do Hub: os 5 cards (`data-nav="planets/people/films/vehicles/species"`) precisam levar cada um pra view certa. Usa uma verificação que não dependa de seletor específico de cada tela, já que são 5 views diferentes — valida pelo título da página."

Aceita com ajustes: a IA leu `js/main.js` para extrair o mapa `TITLES` e criou o `HubPage.js` (Page Object novo, sem precedente no projeto) com os 5 cenários (TC-039 a TC-043). Dois arquivos que colei ficaram corrompidos na cópia (um `Given` faltando no steps, um `/**` virando `**` no Page Object) — corrigidos com apoio da IA a partir do log de erro do terminal (`esbuild`/`TypeError`).

**Prompt 2: Cobertura de recurso específico na API**
> "Na collection do Newman, a gente só cobre listagem (`GET /starships`) e ID inexistente (`GET /vehicles/9999`). Falta testar `GET /starships/{id}` e `GET /vehicles/{id}` com ID válido, retornando um recurso específico — valida status 200, o `name` esperado e os campos técnicos que a aplicação usa no painel de detalhe."

Aceita: a IA identificou a lacuna de cobertura (endpoint singular vs. listagem, classe de equivalência não coberta) e gerou os requests TC-044 (`/starships/10`, Millennium Falcon) e TC-045 (`/vehicles/4`, Sand Crawler) com `pm.test` para status, nome e propriedades (`starship_class`/`hyperdrive_rating`, `vehicle_class`/`cargo_capacity`).

**Prompt 3: Teste de performance (bônus) com k6**
> "Fiquei responsável pelo bônus de performance. Confere se o professor demonstrou alguma ferramenta específica no repositório de referência antes de decidir, e monta pelo menos 2 cenários de carga contra a SWAPI com carga modesta (é API pública de terceiros), com threshold de aceite e relatório HTML."

Aceita: a IA verificou o repositório de referência do professor (sem indicação de ferramenta de performance no README) e gerou o script k6 (`swapi-load.js`) com dois cenários — carga constante (`constant-vus`) e pico (`ramping-vus`) — thresholds `p(95)<2000` e `rate<0.05`, e integração com `k6-reporter` para o HTML.

**Prompt 4: Depuração do ambiente (Git/Node/Windows)**
> "Me guia passo a passo: clonar o repo, criar branch, configurar `user.name`/`user.email`, e resolve esses erros conforme forem aparecendo (colei o log de cada um: política de execução do PowerShell bloqueando `npm`, porta 8080 em uso, `wmic.exe` não encontrado no Windows 11 depois do relatório gerar)."

Aceita: segui as instruções passo a passo e colei cada mensagem de erro do terminal para a IA identificar a causa e o comando de correção.

**Prompt 5: Atualização dos READMEs**
> "Atualiza a tabela 'O que a suíte cobre' do README do cypress-project e a tabela 'O que é testado' do README do api-testing pra incluir os casos TC-039 a TC-045 que acabamos de adicionar, mantendo o mesmo formato de tabela que já existe."

Aceita: a IA localizou as tabelas nos dois READMEs e propôs a atualização mantendo formatação e convenção de nomenclatura existentes.

**Autoria do código:** o código dos cenários, steps, Page Objects, requests e do script k6 foi escrito com apoio da IA a partir das instruções técnicas acima; a execução, depuração final e integração ao repositório foram feitas por mim.

**Como foi a validação:** todos os casos foram rodados localmente (`npm test` no Cypress e no Newman, `k6 run` no script de performance) e só commitados depois de passar.

### Exemplos de prompts — NP2 (DevOps)

**Gabriel Morás**

*Os cinco prompts abaixo são trechos literais das conversas no Claude Code, com a grafia original.*

**Prompt 1: Recusa da divisão de trabalho proposta pela IA**
> "a divisao nao ficou legal, pois cada aluno precisa desenvolver código relacionado a devops."

e, na sequência:
> "então cada um além de mexer com frontend por exemplo, precisa estar envolvido com o devops"

Recusada e refeita: o primeiro plano que a IA produziu separava os integrantes por camada — alguns só no frontend, outros só na infraestrutura. Isso contraria o enunciado, que exige envolvimento de todos com DevOps. Depois dessas duas correções o plano foi reescrito em **fatias verticais**: cada integrante entrega aplicação, containerização e um estágio do pipeline. É essa divisão que está em vigor no projeto.


**Prompt 2: Auditoria da minha entrega contra os critérios do enunciado**
> "com relação aos critérios estabelecidos pelo professor, a minha parte segue rigorosamente todos esses critérios?"

Aceita com ajustes: a revisão encontrou três lacunas reais no que eu já tinha entregue. (1) A imagem não era reproduzível como o critério 2 exige — a base estava numa tag móvel (`lts-jdk17`), os plugins sem versão declarada e o Node em "qualquer 20.x"; (2) o Jenkins reaproveitava o diretório de trabalho entre builds, e uma build chegou a arquivar o artefato de outra; (3) faltava uma verificação de ambiente para os outros quatro integrantes, que trabalham no Windows. As três viraram os PRs #40, #41 e #39.

**Prompt 3: Lacuna que a IA tinha deixado passar no pipeline**
> "uma duvida claude, nao deveriamos criar novos testes no jenkins? a jenkinsfile nao teria que ter testes?"

Aceita: a pergunta expôs uma falha que a IA não havia apontado. O `Jenkinsfile` tinha um estágio de testes, mas ele **só imprimia um aviso** — o pipeline não executava teste nenhum, enquanto o critério 3 exige as etapas obrigatórias "presentes e funcionando". Daí saiu o PR #42, que ligou ao pipeline a coleção Postman/Newman escrita na NP1: 68 asserções a cada build, com relatório JUnit na aba *Tests* e relatório HTML arquivado como artefato.

**Prompt 4: Execução e conferência em vez de explicação aceita**
> "roda a suíte pra confirmar"

Aceita: a suíte Cypress não executava na minha máquina, e a IA deu **três diagnósticos errados em sequência** — versão do Cypress, cache corrompido e tratamento de argumentos do Git Bash. A causa real era a variável de ambiente `ELECTRON_RUN_AS_NODE=1`, que fazia o `Cypress.exe` rodar como Node puro em vez de abrir o navegador. O problema só apareceu porque a ordem foi executar e ler a saída, em vez de aceitar a explicação: depois de limpar a variável, os 61 cenários passaram em 1min39s.


**Como foi a validação:** nada foi dado por pronto sem evidência. A imagem foi reconstruída e conferida (Jenkins 2.541.3, Node 20.20.2, dez plugins nas versões declaradas, zero divergência); o job criado pelo JCasC foi verificado no log de boot; o pipeline foi executado até ficar verde, até ficar vermelho de propósito e até arquivar artefato e relatório; o volume sobreviveu a `down`/`up` e à reconstrução da imagem, preservando o histórico de builds; e as três suítes de teste da NP1 foram rodadas localmente antes de qualquer commit.

**Daniele Letícia**

**Prompt 1: Dúvida sobre cobertura**
> "Os testes passaram, mas isso já garante os 90% de cobertura? Qual a diferença entre cobertura de linhas, funções e ramificações? Confere como isso está configurado na minha parte."

Resultado: testes aprovados não garantem o mínimo de cobertura.
O arquivo `api/jest.config.js` exige 90% em cada uma das quatro métricas
globais. O escopo medido e a exclusão do arquivo de inicialização
`src/server.js` estão justificados em [api/TESTES.md](api/TESTES.md).

**Prompt 2: Etapa de testes e relatórios para o Jenkins**
> "Implemente scripts/ci/testes.sh seguindo o padrão do projeto. O script deve executar os testes em modo CI, propagar falhas de teste ou de cobertura e conferir a geração dos relatórios JUnit, HTML e LCOV nos caminhos esperados pelo Jenkinsfile."

Resultado: script chamado pelo estágio **Testes
unitários**, com saída de erro quando os testes, a cobertura ou a geração
dos relatórios não atendem ao esperado.

**Prompt 3: Rotas de Espécies e testes de contrato**
> "Adicione as rotas de lista e detalhe de Espécies ao BFF usando o padrão dos outros recursos. Teste a preservação dos dados, lista vazia, IDs inválidos, recurso inexistente e falhas da API externa."

Resultado: `api/src/routes/species.js` e testes em
`api/tests/species.test.js`, com casos de lista, detalhe e respostas de erro.

**Prompt 4: Dúvida sobre tradução**
> "Se a tradução agora vai ficar no backend, preciso apagar os dicionários do frontend? Como faço para a tela usar o português que vier do servidor e continuar funcionando quando a resposta não tiver tradução?"

Resultado: a tela de Espécies prioriza os textos `ptBR`
recebidos e mantém os dicionários locais para respostas sem tradução.
O módulo `api/src/domain/traduzir.js` fornece a tradução opcional no BFF,
com testes do domínio e do contrato HTTP.

**Prompt 5: Revisão dos limites dos testes**
> "Esses testes do Cypress com dados simulados provam que a tela está se comunicando com o BFF? O que eles realmente verificam e o que ainda preciso testar quando a parte dos containers estiver integrada?"

Resultado: os quatro cenários Cypress (TC-114 a TC-117) usam
interceptações para verificar apresentação, filtros, cores e escape de
marcação. O TC-118 verifica a lista traduzida e o planeta natal pelo BFF
real, sem simular as respostas, e o TC-119 verifica falha HTTP sem acesso
direto à SWAPI. O ambiente containerizado tem uma verificação própria com
o mesmo cenário e o Compose em execução.

**Como foi a validação:** a execução automatizada local aprovou os 187 testes do BFF,
com 100% de cobertura no escopo medido, e os oito cenários Cypress de
Espécies. O TC-118 conferiu a tradução e o planeta natal pelo BFF real,
sem substituir as respostas; o TC-119 verificou o tratamento de falha HTTP.

**Eduardo Bertozzi**

*Os quatro prompts abaixo são trechos literais das conversas no Claude Code, com a grafia original. Fui responsável pelo Bloco B (imagem da aplicação): a estrutura base do BFF, o `api/Dockerfile`, o `empacotar.sh`, o `imagem.sh` e a ligação de Personagens e Filmes ao BFF. As decisões estão em [api/DECISOES.md](api/DECISOES.md).*

**Prompt 1: Formato do BFF definido pelo que as views já esperam**
> "O formato de resposta deve ser o que as views js/ de Personagens e Filmes já esperam hoje, pra não quebrar os cenários Cypress. [...] Comece lendo o estado atual do repo [...] e me mostre um plano curto antes de escrever código."

Aceita: antes de escrever código, a IA leu as views e mostrou que elas indexam os dados pelo campo `url` e cruzam recursos por ele. Daí veio a proposta de **pass-through fiel**: o BFF devolve o JSON da SWAPI sem reescrever as URLs. Ela também propôs o contrato de erro (400 para id inválido, 404 para inexistente, 502 para SWAPI fora ou timeout, tudo em JSON). Aprovei os dois e eles entraram no PR #48. A comparação do JSON do BFF com o da swapi.info deu idêntico nas quatro rotas, e os cenários Cypress da NP1 passaram sem alteração.

**Prompt 2: Recusa do fallback para a swapi.info no front**
> "Sobre o API_BASE: não faz fallback pra swapi.info no front; a constante vai em js/config.js com /api como padrão, que é do Lima."

Recusada e refeita: o plano da IA previa que o front tentasse o BFF e, se falhasse, chamasse a swapi.info direto, para os testes continuarem passando fora do ambiente containerizado. Recusei porque o fallback esconderia justamente a falha que o smoke test e a aba Network precisam mostrar, e porque o critério de pronto do grupo é nenhuma chamada direta à swapi.info. Ficou `API_BASE = "/api"`, relativo e sem fallback. Para o Cypress funcionar fora do compose, o servidor de teste ganhou um proxy para o BFF (PR #59). Conferido no navegador: 93 requisições, nenhuma para a swapi.info.

**Prompt 3: Rodar os scripts antes do commit expôs uma imagem não reprodutível**
> "Os dois seguindo o padrão do _comum.sh do Gabriel. Roda os dois localmente antes de commitar."

Aceita com ajustes: a primeira versão do `imagem.sh` funcionava, mas, ao rodá-la duas vezes, o mesmo commit gerou imagens com **IDs diferentes** nas builds 42 e 43. A IA testou as causas uma a uma: tirou os labels de data e de número de build (não bastou), fixou `SOURCE_DATE_EPOCH` na data do commit (ainda não bastou) e por fim desligou a atestação de proveniência do buildx (`--provenance=false`). Só com tudo junto o ID ficou igual, e é isso que sustenta o critério 2 (imagem reproduzível). O defeito não aparecia em uma execução isolada; só apareceu porque a ordem foi rodar e comparar.

**Prompt 4: Explicação linha a linha para a defesa**
> "Antes do item 8: me explica o api/Dockerfile linha por linha, e depois o imagem.sh, como se eu fosse te apresentar na defesa oral. Pra cada linha: o que faz, por que está nessa posição, e o que quebraria se eu tirasse."

Aceita com ajustes: ao explicar o próprio código, a IA apontou três pontos fracos que não tinha mencionado ao entregá-lo. (1) O `COPY src` do estágio build não tinha uso na época. (2) O `npm prune --omit=dev` não removia nada porque ainda não havia devDependencies; hoje, com os testes da Daniele, ele reduz o `node_modules` de 76 MB para 19,6 MB. (3) A conferência de usuário não-root do `imagem.sh` não pega `root:root`. A explicação mostrou também que `ENV PORT=3000` não é redundante: sem ele, o HEALTHCHECK do Dockerfile aponta para `localhost:/api/health` e o container nunca fica saudável fora do compose.

**Como foi a validação:** cada PR foi testado antes do commit. O BFF foi testado com `npm start` e curl em todas as rotas, nos casos 400, 404 e 502 e com a SWAPI fora e travada. A imagem foi construída e conferida com `docker build` (healthy em ~6 s, `whoami` = `node`, código sem permissão de escrita, `docker stop` em 1 s). O `empacotar.sh` e o `imagem.sh` rodaram com as variáveis do Jenkins simuladas, e foi conferido que eles recusam `latest` e tag inválida. Por fim, rodei a suíte Cypress BDD completa via `npm test` (65/65) e a do Jest do BFF (100% de cobertura).

**Samile Barbosa**

Bloco D (orquestração): Docker Compose, cache Redis, smoke test e INFRA.md. Usei o Claude pelo chat (claude.ai), e não pelo Claude Code. Abaixo, commit por commit: o que pedi, o que a IA propôs, o que eu decidi ou conferi.

**Prompt 1: Estrutura inicial do Docker Compose e divisão dos commits**

> "Contexto: sou a Samile, Bloco D do projeto S07 NP2, Uso Windows com PowerShell e Docker Desktop. O repositório é gabrielmorass/Star-Wars-API e ainda não tem docker-compose.yml na main.
> me passa o arquivo completo, os comandos de validação (config, up, ps, down) com o resultado esperado de cada um , e o comando de commit."

Resultado: Compose, rede, volumes e redis (infra(compose): adiciona rede codex-net, volumes e serviço redis com healthcheck) Arquivo: docker-compose.yml (raiz). Pedi ajuda com o passo a passo de cada commit do compose e o arquivo do primeiro. A IA propôs dividir o compose em quatro commits (redis, api e web, jenkins, desenvolvimento) e escreveu o primeiro: rede codex-net (bridge), volumes jenkins_home e redis_data, e o serviço redis (redis:7-alpine, appendonly yes, healthcheck com redis-cli ping a cada 10 s, reinício unless-stopped). Eu rodei a validação depois do commit: docker compose config, up -d redis e ps, que mostrou Up 12 seconds (healthy). Um commit vazio ficou no histórico antes desse, e a decisão foi não reescrever o histórico e usar Squash and merge no PR.

**Prompt 2: Smoke test para validar uma segunda cópia do ambiente dentro do Jenkins**

> "vou escrever um smoke test que sobe uma segunda copia do ambiente dentro do Jenkns o site já roda na 8080 e a api na 3000 no mesmo host, me manda o comandoe o resultado esperado do git diff e do docker compose config"

Resultados: Arquivo: scripts/ci/smoke.sh. A IA releu o plano, leu o \_comum.sh e o testes-api.sh do Gabriel e escreveu o script no mesmo padrão (etapa, log, ok, falhar, exigir_comando). Decisões da IA, aceitas por mim: subir só redis, api e web (o Jenkins é quem executa o script); usar um projeto próprio (smoke-codex) e portas próprias (18080 e 13000); fazer as quatro verificações por dentro da rede com docker compose exec (web alcança a api, proxy do nginx, rota real com 200 e name no corpo, PONG do Redis), porque no pipeline um localhost de dentro do Jenkins não chega nos containers do host; e derrubar tudo com trap EXIT, passando ou falhando. Rodei bash -n e o script no Git Bash. No WSL deu erro de Docker não encontrado; no Git Bash o script falhou por falta do web/, e docker compose -p smoke-codex ps -a voltou vazio, o que prova a limpeza.

**Prompt 3: Código da IA descartado quando o código real apareceu**

> "tive updates do eduardo , podemos continuar direito agora"

Resultados: Cache Redis (feat(api): adiciona camada de cache Redis com degradação graciosa) Arquivos: api/src/services/cache.js, api/package.json, api/package-lock.json. Pedi para escrever o cache. A primeira versão foi feita sem ver o BFF do Eduardo. Depois que colei o app.js, o \_recurso.js, o swapi.js e o README dele, a IA reescreveu para o padrão combinado: criarCache (cliente injetado, TTL padrão de 300 s, limite de 200 ms por operação, prefixo codex:) com obter, guardar e lembrar; comCache, que envolve o swapi.buscar; e ativarCache, que liga o cache só quando existe REDIS_URL, com disableOfflineQueue e um tratador de error, sem o qual o Node cairia junto com o Redis. A IA testou o módulo em ambiente simulado, e erros da SWAPI nunca vão para o cache. Eu validei com o Redis de verdade: duas chamadas a /api/vehicles deixaram a chave codex:vehicles; com docker compose stop redis, /api/starships continuou respondendo 200, e o log mostrou Redis indisponível e The client is offline. O ttl veio 128 e não 300, porque a chave do teste anterior sobreviveu no volume redis_data

**Prompt 4: Criação da documentação de infraestrutura (INFRA.md)**

> "o plano exige um INFRA.md na raiz. Colo abaixo as exigências do plano para esse arquivo, o .env.example, o docker-compose.yml e o smoke.sh atuais"

**4.5: Commit enviado com o arquivo vazio**

> "calma qu esqueci de salvar e o infra nao foi com o conteudo"

Resultados: A IA releu o plano para saber o que o arquivo precisa conter e pediu o .env.example e o compose da main para montar a tabela de variáveis. O arquivo tem topologia, quem fala com quem, portas, variáveis, comandos, volumes, cache, smoke e problemas comuns. Ele foi comitado e enviado vazio, porque eu não tinha salvo, e a IA recomendou um commit novo em vez de reescrever o histórico. Os testes de persistência alimentaram a seção sobre volumes: com o Jenkins, depois de down e up, o ps -a veio vazio, o volume codex_jenkins_home continuou na lista, e o job com o build #1 e a duração de 59 s reapareceram iguais.

**Lima**

**Prompt 1: Dividir o Bloco E a partir do plano**

> "Given the project, separate and build a blueprint development plan with the assingments attributed to Lima"

Aceita com ajustes: anexei o `plano-np2-devops.docx`. O Claude leu o Bloco E, listou as cinco entregas, ordenou por prioridade, pré-requisito e escreveu rascunhos de referência dos quatro arquivos. Ele testou só o que dava para testar fora do repositório (a sintaxe do script e o envio do `notificar.js` com um transporte simulado).

**Prompt 2: Container web com nginx**

> "Inspect the repo root and list every file the static frontend needs at runtime [...] resolve the upstream at request time via Docker DNS (resolver 127.0.0.11 + variable in proxy_pass) so nginx starts even if api isn't up [...] and verify the code developed in the last commit."

Aceita com ajustes: o Claude inspecionou o repositório e acertou o que os rascunhos não sabiam: copiou também `public/favicon.svg` e `src/data/planets-map.json`, além de `index.html`, `css/` e `js/`, e fixou o nginx em `1.27.5-alpine` por digest. O `docker compose build web` passou. A validação mostrou duas falhas fora do que foi desenvolvido: o `docker-compose.yml` apontava o build para `./web` e o healthcheck do compose usava `localhost`, que dentro do Alpine provavelmente resolve para IPv6 enquanto o nginx escuta só em IPv4. Corrigi no compose (contexto na raiz, `web/Dockerfile` e `127.0.0.1`), em vez de mexer no `nginx.conf`. Depois disso, `api`, `redis` e `web` ficaram `healthy`.

**Prompt 3: Publicação no Docker Hub e ligação no Jenkinsfile**

> "Read scripts/ci/_comum.sh and scripts/ci/imagem.sh first, follow their conventions, and tell me the exact image name and tag scheme imagem.sh produces before writing anything. [...] docker login with DOCKERHUB_USER and DOCKERHUB_TOKEN from the environment using --password-stdin (never as an argument) [...] always docker logout via trap, even on failure, verify publicar.sh"

Aceita com ajustes: a validção retornou que `publicar.sh` seguiu o padrão dos scripts do Gabriel e do Eduardo (mensagens `[ci]` e `[erro]`, login por `--password-stdin`). Na primeira conferência, porém, o arquivo não existia no repositório. Ao revisar o bloco de notificação do Jenkinsfile, vi que faltavam o `npm ci` em `scripts/ci` (sem ele o Jenkins falharia com `Cannot find module 'nodemailer'` no fim de toda build) e o `try/catch` que impede uma falha de e-mail de mudar o resultado da build. Corrigi num PR próprio. Rodando `imagem.sh` e `publicar.sh` localmente.

**Prompt 4: README da NP2**

> "Rewrite README.md for NP2, keeping existing text that is still true. [...] . Validate the workflow and list your assumptions."

**Como foi a validação:** o `web` foi construído com `docker compose build web` e o ambiente subido com `docker compose up -d`: `api`, `redis` e `web` saudáveis, `http://localhost:8080/` respondendo 200, `/api/health` respondendo `ok` e `/api/people` respondendo 200 pelo proxy do nginx. Os scripts passaram por `bash -n` e `node --check`, e sem as variáveis de ambiente ambos falham com mensagem clara. A imagem foi publicada no Docker Hub; depois de `docker logout`, o `docker pull` funcionou e as tags apareceram em janela anônima, o que confirma que o repositório é público.

### O que não foi feito por IA

- Definição do escopo e das views do site (Hub, Planetas, Personagens, Filmes, Naves e Veículos, Espécies).
- Decisões de dados e inferências da equipe (regiões/coordenadas do mapa da galáxia, anos da cronologia da saga, vocabulário de tradução pt-BR) — documentadas na seção "Decisões de dados" deste README.
- Decisão final sobre a distribuição das tarefas entre os integrantes e a organização dos Pull Requests.
- Entrega do Bloco B em três PRs pequenos (#48 BFF, #49 imagem, #50 scripts de CI), na ordem de quem destravava mais colegas, em vez de um PR completo no fim.
- Requisitos do BFF definidos pelo Eduardo antes de qualquer código: preservar o formato que as views já consumiam, separar `app.js` de `server.js` para os testes do Bloco C e expor uma função única `buscar()` para o cache do Bloco D.
- A recusa do fallback para a swapi.info no front, e o critério de que nenhuma chamada saia direto para ela.
- Aprovação do escopo das alterações e dos testes pelo grupo. A elaboração dos casos e a implementação das suítes também tiveram apoio de IA, conforme os relatos acima.
- Decisão da ferramenta de performance (k6) e da carga usada nos testes, por se tratar de API pública de terceiros.
