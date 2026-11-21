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

## Cantor Cristão — motor pronto, leitor PARADO ⏸️
- **Feito:** o motor de acordes/transposição/busca como domínio puro
  (`src/modulos/cantor/dominio/`), com 29 testes e **validação cruzada: 79.304
  comparações (581 hinos × 8 transposições) contra o motor antigo, 0 divergências**.
- **Leitor construído, mas NÃO ligado** (`src/modulos/cantor/aplicacao|infraestrutura|apresentacao`):
  a visão do hino em React funciona na abertura, mas **quebra ao re-renderizar**
  (ex.: transpor). Motivo: a visão do hino não é só do `cantor.js` — os módulos
  `cifras.js` (diagramas de acordes), `vozes.js` e `extras.js` (botão de PDF)
  **injetam nós no DOM que o React controla**; ao reconciliar, o React dá
  `insertBefore ... not a child` e a tela zera.
- **Decisão pendente (do usuário):** (a) migrar o CLUSTER inteiro do hino —
  cantor + cifras (diagramas) + vozes + PDF — para React, grande; (b) ligar o
  leitor React suprimindo esses enfeites na subárvore `.tela-react`, perdendo
  os diagramas/PDF/voz até migrá-los; ou (c) manter o hino no legado (estável)
  e usar o motor React só quando o resto migrar.
- **Enquanto isso:** o Cantor segue 100% no legado (estável, sem regressão).

## Etapa 6 — Cifra, tom e áudio (a base dos hinários) ⏳
- **Arquivos:** `cifras.js`, `tom-audio.js`, `tom-worker.js`, `dsp_core.js`, `vozes.js`
- **Por que antes dos hinários:** Cantor, Harpa e o editor de música usam
  tudo isto (transpor tom, tocar a nota, mostrar a cifra). Migrar a base uma
  vez evita repetir nas etapas 7 e 8.
- **Cuidado:** é a parte mais técnica (processamento de som). Testar bastante
  o tom e o áudio antes de seguir.

## Etapa 7 — Cantor Cristão ⏳
- **Arquivos:** `cantor.js`, `partitura-pdf.js` (+ parte do `extras.js`: letra dos hinos)
- **Depende de:** etapa 6.
- **O que entrega:** hinário do Cantor Cristão (busca, cifra, letra, áudio, partitura).
- **Observação:** `hinos.js` e `harpa_data.js` são **dados** (as letras), não
  viram código — continuam como estão.

## Etapa 8 — Harpa Cristã e HCC ⏳
- **Arquivos:** `harpa.js` (+ parte do `extras.js`: HCC, partituras da Harpa)
- **Depende de:** etapas 6 e 7 (reaproveita quase tudo do Cantor).
- **O que entrega:** Harpa e HCC com a mesma paridade (cifra, letra, áudio, partitura).

---

## Etapa 9 — Culto / Setlist ⏳
- **Arquivos:** `culto.js` (1388 linhas — a maior)
- **Depende de:** etapas 6–8 (o setlist usa músicas dos três hinários) e a
  etapa 2 (escala).
- **Por que quase no fim:** é o coração do app no domingo (Modo Culto, projetor,
  sincronização em tempo real). Só migrar quando as peças que ele usa já
  estiverem estáveis em React.

## Etapa 10 — Infraestrutura ⏳
- **Arquivos:** `push.js`, `telegram.js`, `sync.js`, `seguranca.js`, `ajustes.js`,
  `cores.js`, `tour.js`, `temp-acervo.js`, `sw.js`
- **O que entrega:** notificações, sincronização offline, segurança e ajustes
  passam para `src/`. O service worker vira `vite-plugin-pwa` (acaba o controle
  de versão de cache na mão).
- **Observação:** pode ser adiantada em partes se algo travar antes.

## Etapa 11 — Casca do app + React Router ⏳
- **Arquivos:** os scripts embutidos no `index.html` (login, menu lateral,
  perfil, Painel do ADM, botão voltar) e o que sobrar de `extras.js` / `melhorias.js`.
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
