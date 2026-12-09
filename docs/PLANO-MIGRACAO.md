# Plano de migração — tela por tela

Ordem sugerida para migrar o app de JavaScript antigo (`public/legado/`) para
React + TypeScript (`src/modulos/`). Cada etapa é independente e deixa o app
funcionando. Siga a de cima para baixo: as primeiras são as mais fáceis e
preparam o caminho para as últimas.

Para **como** migrar uma tela, veja `ARQUITETURA.md`, seção 7.
Regra geral de cada etapa:
1. Criar o módulo em `src/modulos/<nome>/` copiando a estrutura do Financeiro.
2. Ligar no `src/main.tsx`.
3. Apagar do arquivo antigo só o que foi migrado (e o remendo em `extras.js`/`melhorias.js`).
4. `npm run checar && npm test && npm run build` e testar no celular.
5. Subir a versão (`APP_V` no `index.html` e `CACHE` no `public/sw.js`).

Legenda: ✅ feito · ⏳ a fazer

---

## Etapa 0 — Financeiro ✅
Base do padrão (Clean Architecture, tema, componentes compartilhados).
Serve de modelo para todas as outras.

---

## Etapa 1 — Inventário ✅
- **Arquivos:** `inventario.js` (removido)
- **O que entregou:** tela de equipamentos em React (lista, busca e filtros,
  cadastro/edição com categorias em cascata e "OUTROS", detalhe, histórico,
  foto com cópia no Drive), seguindo o mesmo padrão do Financeiro.
- **Correção de escopo:** o `setores-e-drive.js` e o `papeis.js` **não** foram
  eliminados aqui. Eles não são só o Inventário: contêm o sistema de permissões
  (`podeSetor`), a sincronização com o Drive e o Painel de ADMs, que as telas
  ainda-antigas e a tela `admin` usam. O Inventário React reaproveita esses
  serviços pela ponte. A eliminação fica para a **Etapa 11** (casca do app),
  quando a tela `admin` também virar React.

> **Reordenação (feita durante a migração):** ao ler o código vimos que
> `escala.js`, `membros.js`, `avisos.js` e `central.js` **não são telas
> isoladas** — eles substituem funções que o app inteiro usa (a "semana
> vigente" da escala; login, menu e cadastro em membros; notificações e
> presença em avisos). Migrá-los puxa junto pedaços do `index.html` e o
> modelo de dados do Culto. Por isso foram adiados para perto da casca
> (Etapas 9–11). As telas **realmente isoladas** (definem só a própria rota)
> vêm primeiro: Academia, Ensaios, Músicas cantadas.

## Etapa 2 — Academia de Música ✅
- **Arquivos:** `academia.js` (removido)
- **O que entregou:** seções de estudo (vídeos, PDFs, áudios, links); o ADM
  adiciona/edita/reordena, envia arquivos ao Google Drive e importa vários de
  uma vez. Tabela `materiais`.
- **Novidade reaproveitável:** a ponte ganhou acesso ao Google Drive e ao
  `ehAdmin`; a sessão compartilhada ganhou `ehAdministrador()`. As telas React
  passaram a ter a classe `tela-react`, que impede os "enfeites" do `extras.js`
  (checkboxes de seleção, barra de áudio) de decorarem o DOM do React.

## Etapa 3 — Ensaios ✅
- **Arquivos:** `ensaio.js` (removido)
- **O que entregou:** lista de ensaios; no detalhe, presença dos membros e
  músicas com cronômetro por música (o tempo soma e fica salvo). Guarda tudo
  na configuração `ensaios` (sem tabela nem tempo real).
- **Novidade:** a ponte expõe `abrirFerramentas()` (metrônomo / afinador).

## Etapa 4 — Músicas cantadas (histórico) ✅
- **Arquivos:** `cantadas.js` e `temp-acervo.js` (removidos)
- **O que entregou:** histórico com busca, filtro A–Z, 8 filtros avançados,
  ordenação, CSV (ADM), painel de estatísticas, estatísticas por música e o
  "Editar registros" do ADM. Primeira tela com PONTE para o legado:
  `window.abrirEstatisticasMusica` (usada por Cantor/Harpa/HCC) passou a abrir
  o modal React.
- **Observação:** a formação da escala nas estatísticas por música segue
  mostrando "sem escala" (a função `__escLinhaPorData` nunca existiu no app).

---

## Cantor Cristão — leitor em React ✅ (decisão: alternativa "b")
- **Motor de acordes/transposição/busca** como domínio puro
  (`src/modulos/cantor/dominio/`): **validação cruzada 79.304 comparações
  (581 hinos × 8 transposições), 0 divergências**.
- **Motor de diagramas + áudio** como módulo compartilhado
  (`src/modulos/acordes/`): parsing, posições de violão, variações de piano,
  diagramas SVG (violão e piano), janela "VARIAR" e áudio (amostras FluidR3
  com reserva sintetizada). **Validação cruzada da matemática: 1.682
  combinações, 0 divergências.**
- **Leitor React LIGADO** (commit `58bbbd8`): lista com busca, visão do hino,
  cifra, transpor, rolagem, letra, favoritos, painel "Acordes desta música"
  (violão/piano) e acordes clicáveis que abrem a janela VARIAR.
- **Como o crash foi resolvido:** em vez de deixar `cifras.js`/`vozes.js`/
  `extras.js` decorarem o DOM do React (o que dava `insertBefore ... not a
  child` ao transpor), esses enfeites são **suprimidos na subárvore
  `.tela-react`** (6 guardas no `extras.js`) e redesenhados em React.
- **Verificado no navegador:** 8+ transposições sem crash, 0 erros de console,
  diagramas violão/piano corretos, clique no acorde abre VARIAR.

## Etapa 6 — Cifra, tom e áudio (a base dos hinários) 🔄 parcial
- **Arquivos:** `cifras.js`, `tom-audio.js`, `tom-worker.js`, `dsp_core.js`, `vozes.js`
- **Feito:** a parte que o Cantor usa — cifra, transposição, diagramas de
  acordes e áudio — já vive em React (`src/modulos/acordes/` + domínio do
  Cantor). Os `.js` legados **continuam no repo** porque Harpa/HCC ainda os
  usam; serão removidos quando a Etapa 8 migrar.
- **Falta:** reaproveitar esse motor na Harpa/HCC (Etapa 8) e então apagar os
  `.js` legados correspondentes.

## Etapa 7 — Cantor Cristão ✅ (leitor) · ⏳ ações de ADM
- **Arquivos:** `cantor.js`, `partitura-pdf.js` (+ parte do `extras.js`)
- **Entregue:** hinário do Cantor em React (busca, cifra, letra, transpor,
  rolagem, favoritos, acordes). `cantor.js` ainda não foi apagado (a lista e a
  navegação são montadas na casca legada por enquanto).
- **Adiado para a fase de ADM:** editar cifra, modo "ao vivo", "Enviar para
  SETLIST" e "Cifra em PDF" (seguem funcionando nos outros hinários legados).
- **Observação:** `hinos.js` e `harpa_data.js` são **dados** (as letras), não
  viram código — continuam como estão.

## Etapa 8 — Harpa Cristã e HCC ✅ (leitores) · ⏳ ações de ADM
- **Arquivos:** `harpa.js`, seção HCC do `extras.js` (ainda no repo; removidos na casca)
- **Harpa:** o módulo `cantor` virou um **hinário parametrizável**
  (`ConfiguracaoDoHinario`): Cantor e Harpa são duas instâncias do MESMO leitor.
  Novo módulo `src/modulos/harpa/` só com a configuração (dados `HARPA`, chaves
  `ibnm_hr_*`, prefixo `hr:`, rota `harpa`, partitura `partituras_harpa/`).
- **HCC:** módulo novo `src/modulos/hcc/` — cifra em **texto livre** (motor de
  cifra-texto portado como domínio puro e validado contra o legado: 0/20
  `ehLinhaDeAcordes`, 0/392 `transporTom`; `transporTexto` 1/140, que é um bug
  do legado evitado). Lista do Supabase via ponte, transposição, PARTITURA no
  site da Coletânea, YouTube. Hoje os hinos são só-PDF (ninguém escreveu cifra
  ainda); quando um ADM escrever, a cifra aparece transponível.
- **Reaproveitado:** os três hinários usam o mesmo módulo `acordes` (painel
  violão/piano + janela VARIAR + áudio).
- **Verificado:** Cantor/Harpa/HCC ligados juntos, transpõem sem crash, 137
  testes, tsc e build OK.
- **Adiado p/ a fase de ADM:** editar cifra, "Enviar para SETLIST", ao vivo,
  compartilhar/WhatsApp, link do YouTube. O **Setlist** já abre o HCC (e o
  Cantor/Harpa) no leitor React (ver Etapa 9); as outras entradas legadas
  (`window.hccAbrir` em notificações, busca, tour) seguem no legado por ora.

## Música do cadastro ✅ lista + favoritos · ⏸ leitor React desligado
- **Módulo:** `src/modulos/musica/` (rotas `musicas` e `favoritos`).
- **Lista:** abas por origem, busca sem acento (título/artista/letra), temas,
  alfabeto, "Ver mais" (guardado ao voltar), estrela (grava na nuvem, tabela
  `favoritos`, como o `toggleFav`) e etiquetas (cifra · letra · áudio). Regras
  em `dominio/lista.ts`. ADM: adicionar, títulos parecidos, importar, buscar
  cifras e marcar várias para excluir (classes próprias `mu-*`: as `bk-*` são
  vigiadas pelo `extras.js`, que criava um 2º botão "Excluir" inútil).
- **Favoritos:** músicas + hinos com ★ (Cantor **e Harpa**), via
  `src/ponte/favoritosDeHinos.ts`.
- **Leitor:** tocar numa música abre o **leitor do app antigo**. O leitor
  React (`apresentacao/TelaMusica.tsx`) existe mas está DESLIGADO: a revisão
  mostrou que faltam nele tom/transposição e tom do culto, rolagem
  automática, navegação ◀▶ do culto (projetar letra, metrônomo, "usar este
  tom no culto"), excluir música, letra (editar/excluir), gestão de áudios e
  vozes, "Cifra em PDF", partitura do storage, barra de ensaio do player,
  ajuste "cf-fit" da cifra, aba/zoom guardados, volta à mesma música depois
  de recarregar, e a sanitização da cifra precisa usar `DOMParser` (hoje
  `innerHTML` num div ativo). Religar só quando tiver tudo isso.
- **Código morto (apagar na limpeza da casca):** `ROTAS.musicas`/`favoritos`
  do `index.html` e as capas em `papeis.js`, `cifras.js`, `telegram.js` e
  `cantor.js` (`renderFavoritosUnificado`).

---

## Escala ✅ (tela) · importação e presença pelo legado
- **Módulo:** `src/modulos/escala/` (rota `escala`).
- **O que entregou:** cartões ou tabela por culto, filtros Próximas / Todas /
  Minhas (mesma chave `ibnm_escala_vis`), culto desta semana em dourado e o
  seu nome destacado, "você está escalado", cartão de presença, confirmações
  da semana (ADM) e Escala inteligente (ADM principal).
- **Domínio portado e validado contra o `escala.js` de verdade** (o teste
  carrega o arquivo legado): culto da semana e data de cada linha, dia a dia
  por 365 dias, em dois formatos de planilha — 0 divergências.
- **Bug corrigido (nos dois lados):** data ISO "2026-06-07" era lida como
  26/06/2007. Corrigido também no `escala.js`, para os avisos (que ainda usam
  o `linhaVigenteIdx` antigo) concordarem com a tela.
- **Segue no legado (por design):** importar a planilha (`importarEscala`:
  XLSX + gravação + notificações) e `confirmarPresenca` (gravação + aviso aos
  ADMs). O `escala.js` continua carregado porque corrige a "semana vigente"
  que avisos/central/início ainda usam.
- **Código morto (apagar na limpeza da casca):** `ROTAS.escala` do
  `index.html`, a capa do v2feats (presença/confirmações), a do `escala.js`
  (cartões/tabela) e a do `extras.js` (escala inteligente).

## Início ✅
- **Módulo:** `src/modulos/inicio/` (rota `inicio`, a primeira tela).
- **O que entregou:** saudação, destaque "SETLIST · ESTA SEMANA" (datas,
  YouTube, tema/texto base; "Ainda não publicado" / "⏳ Atualizando…"),
  aniversariante do dia (com "Dar parabéns" no WhatsApp), atalhos, "você
  está na escala desta semana", ordem dos eventos da semana e o cartão do
  SETLIST da próxima semana ("já pode ensaiar!" para quem está escalado).
- **Reaproveita:** o `CartaoDoSetlist` e os casos de uso do módulo SETLIST
  (ganharam `temAlgumSetlist`, `datas` e `pedirAbrirSetlist`) e o domínio da
  Escala (`funcoesDoUsuarioNaSemana`, `funcoesDoUsuarioNoPeriodo`).
- **Abertura:** o app antigo desenha o Início antes do React carregar; o
  módulo redesenha uma vez se o Início antigo ainda estiver na tela.
- **Código morto (apagar na limpeza da casca):** `ROTAS.inicio` do
  `index.html` e as capas em `culto.js`, `avisos.js` (aniversário) e
  `extras.js` (seções 43 e 45).
- **Segue no legado:** os avisos automáticos (aniversário, resumo semanal),
  que rodam em segundo plano no `avisos.js`.

---

## Etapa 9 — Culto / Setlist 🔄 leitor feito · editor/ADM adiado
- **Arquivos:** `culto.js` (seções 1 e 3; o resto segue no legado)
- **Feito (leitor):** tela do SETLIST (`src/modulos/setlist/`) e Modo Projetor
  (`src/modulos/projetor/`) em React.
  - **Setlist:** modelo de dados portado como domínio puro (seleção por semana —
    a tela real é a do `extras.js`, não a `ROTAS.playlist` crua — + reserva do
    `culto.js`), validado contra o legado (42 comparações, 0 divergências).
    Mostra a lista por semana e o detalhe com eventos, itens e tom do culto.
  - **Projetor:** geração de slides portada e validada (Cantor 581/0, Harpa
    640/0); overlay React em tela cheia substitui `window.projetar/
    projetarSetlist`.
- **Adiado p/ a fase de ADM (segue no legado, por design "leitor-primeiro"):**
  montar/editar/publicar setlist, eventos (concluir/reordenar), virada
  automática de semana, gravação no histórico, tom do culto (fixar), e a
  sincronização em tempo real da publicação.
- **Deep-link do item (feito):** clicar num hino do setlist (cc:/hr:/hcc:)
  abre o LEITOR REACT do hino, não mais a tela antiga. Um registro na ponte
  (`src/ponte/leitorDeHinos.ts`) junta os três hinários por prefixo; a abertura
  "de fora" usa a memória de tela compartilhada
  (`src/compartilhado/apresentacao/memoriaDeTela.ts`). Música do cadastro (sem
  prefixo) segue no legado (ainda não há leitor React de música). A barra do
  culto dentro do hino (navegar ◀▶ pelo setlist, 📺 projetar, 📌 fixar tom)
  fica para a fase de ADM.
- **Pendências:** badge "você está escalado" (depende da escala).
- **Verificado:** os três hinários + setlist + projetor juntos, tsc limpo,
  160 testes, build OK, 0 pageerrors.

## Etapa 10 — Infraestrutura 🔄 service worker (PWA) feito · resto → Etapa 11
Ao abrir a etapa vimos que quase tudo aqui está **preso à casca legada** e, na
prática, pertence à Etapa 11 (ou à fase de ADM). Só o service worker é separável
agora — e era o item que mais pesava ("controle de versão de cache na mão").

- **Feito — Service worker / PWA (`sw.js` removido):** o SW agora nasce de
  `src/sw.ts` (TypeScript), compilado por `scripts/build-sw.mjs` e ligado no
  `src/main.tsx` com o `workbox-window`. O **precache é automático**: cada build
  lista o que gerou com uma revisão (md5) — acabou bumpar `CACHE`/`CORE` no
  `sw.js` e a versão de cache no `index.html` (o `APP_V` fica só como rótulo de
  versão para a tela). Mantidos: o **Web Push** (mesmo contrato do `push.js`) e
  os caches próprios de fotos/partituras/intros. O registro manual antigo no
  `index.html` foi neutralizado.
  - **Nota de build (Windows):** o esperado era `vite-plugin-pwa`, mas nesta
    máquina a política de Controle de Aplicativo bloqueia o binário nativo do
    rollup quando ele é recarregado num processo separado (o build do SW). Por
    isso o SW é empacotado com **esbuild** (subprocesso próprio, sem bloqueio) e
    o manifesto é injetado à mão — mesmo resultado, sem o nested-build do rollup.
    `vite-plugin-pwa`/`workbox-build` ficaram instalados mas **não usados** (dá
    pra podar depois).
- **Reclassificado → Etapa 11 (casca):** `seguranca.js` (precisa rodar antes do
  Supabase e envelopa o `sb`), `sync.js` (patcha `sb.from`, mexe em `DB`/`APP_CFG`
  e ~20 globais), e os remendos de UI `cores.js`, `ajustes.js`, `tour.js`.
- **Reclassificado → fase de ADM:** `telegram.js` (não é infra — é importar
  cifra via Telegram, mexe no editor de cifra dos hinários).
- **Já removido antes:** `temp-acervo.js` (na Etapa 4).

## Correção geral — seção de permissões nas telas React
O `papeis.js` marca `__secAtual` (a seção que um ADM secundário pode editar)
envolvendo cada função de `ROTAS` quando carrega. As telas React substituem
essas funções depois, então a marcação se perdia (afetava também Academia,
Ensaios, Cantor, Harpa, Setlist). `registrarTela` agora marca sempre, com a
mesma tabela (`SECAO_DA_PAGINA`), e zera nas páginas sem seção.

## Etapa 11 — Casca do app + React Router 🔄 Perfil feito
- **Arquivos:** os scripts embutidos no `index.html` (login, menu lateral,
  perfil, Painel do ADM, botão voltar), o que sobrar de `extras.js` /
  `melhorias.js`, e a infra presa à casca reclassificada da Etapa 10:
  `seguranca.js`, `sync.js`, `cores.js`, `ajustes.js`, `tour.js`.
- **1ª fatia (feita) — Perfil:** `src/modulos/perfil/` em React (foto no
  Supabase, editar dados/função, tamanho da letra, modo escuro, permissão de
  notificação e card de versão). Reaproveita as classes visuais da casca
  (`.card`, `.perfil-*`, `.fs-*`) para ficar idêntico. A ponte ganhou os
  serviços da casca (tema, fonte, menu, avatar, versão, atualizar) e a troca de
  senha **ainda abre a janela antiga** (login/segurança seguem no legado). O
  `ROTAS.perfil` antigo e seus remendos (`push.js`/`ajustes.js`) viram código
  morto — removidos só na limpeza final da casca.
- **Próximas fatias:** menu lateral, login, Painel do ADM, botão voltar e, por
  fim, o **React Router** no lugar do `go()` (quando `src/ponte/` e
  `public/legado/` forem apagados).
- **O que entrega:** o app inteiro em React. Entra o **React Router** no lugar
  do `go()` antigo; a pasta `src/ponte/` e toda a `public/legado/` são **apagadas**.
- **Pronto quando:** `index.html` ficar só com o "esqueleto" (o `<div>` raiz e
  o `<script>` do React), sem telas embutidas.

---

## Como medir o progresso
Quanto código antigo ainda resta:
```bash
wc -l public/legado/*.js | tail -1
```
A cada etapa esse número cai. No fim, a pasta `public/legado/` deixa de existir.

## Observação sobre `extras.js` e `melhorias.js`
Eles não são telas: são "remendos" que ajustam outras telas depois de prontas.
Não têm uma etapa própria — vão **encolhendo** a cada etapa, conforme o remendo
de cada tela é incorporado à versão React dela. Quando a última tela migrar,
eles somem sozinhos.
