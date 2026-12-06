# Arquitetura do código novo

Este guia é para quem vai **manter** o app, mesmo sem muita experiência.
A regra de ouro: **cada arquivo faz uma coisa só, e o nome diz qual**.

## 1. Como o app novo convive com o antigo

O app antigo (`index.html` + `public/legado/*.js`) ainda cuida do login, do menu
e da maioria das telas. Ele troca de página chamando `go('nome-da-pagina')`.

```
index.html carrega o app antigo  →  depois carrega src/main.tsx
                                        │
                                        ▼
            registrarTela('financeiro', TelaFinanceiro)
                                        │
            go('financeiro') agora desenha a tela React
```

- **`src/ponte/appAntigo.ts`** é o único arquivo que conversa com o app antigo
  (usuário logado, permissões, aviso na tela, Supabase, botão "voltar").
- **`src/ponte/registrarTela.tsx`** liga uma tela React ao menu antigo.
- A pasta `ponte/` é temporária: some quando o app antigo for todo migrado.

## 2. As quatro camadas (Clean Architecture)

Cada módulo tem quatro pastas. Lendo de dentro para fora:

| Camada | Pergunta que responde | Exemplo no Financeiro |
|---|---|---|
| `dominio/` | **Quais são as regras?** Contas e textos, sem tela e sem banco. | `calcularSaldos`, `montarTextoDoRecibo` |
| `aplicacao/` | **O que o usuário pode fazer?** Um arquivo por ação (caso de uso). | `confirmarDoacao`, `salvarLancamento` |
| `infraestrutura/` | **Onde os dados ficam?** Supabase, app antigo. | `repositorioDeDoacoes` |
| `apresentacao/` | **Como aparece na tela?** Componentes React. | `TelaFinanceiro`, `JanelaDeDoar` |

```
src/modulos/financeiro/
  index.tsx                 liga o módulo ao menu do app
  montagem.ts               encaixa as implementações reais nos casos de uso

  dominio/                  REGRAS (funções puras)
    tipos.ts                  Lancamento, Doacao, ConfiguracaoDaDoacao...
    calculos.ts               saldos, meses, gráfico
    doacao.ts                 PIX, WhatsApp, recibo, entrada da doação
    lancamento.ts             validação e pastas do comprovante
    comprovantes.ts           como mostrar foto/PDF
    planilha.ts               CSV

  aplicacao/                AÇÕES
    portas.ts                 contratos: o que as ações precisam (sem dizer como)
    casos-de-uso/             um arquivo por ação: salvarLancamento.ts, iniciarDoacao.ts...
    casosDeUsoDoFinanceiro.ts junta todas as ações, prontas para a tela

  infraestrutura/           IMPLEMENTAÇÕES DAS PORTAS
    supabase/                 lançamentos, doações, arquivos, tempo real
    configuracaoNoAppAntigo.ts

  apresentacao/             TELA
    TelaFinanceiro.tsx        organiza a tela; não tem regra de negócio
    componentes/              ResumoDoSaldo, ListaDeLancamentos, GraficoDeSeisMeses...
    janelas/                  JanelaDeDoar, JanelaDeLancamento...
    ganchos/                  estado que se atualiza sozinho (tempo real)
    contexto.tsx              entrega os casos de uso aos componentes
    financeiro.css

  testes/portasFalsas.ts    banco e app de mentira, para os testes
```

O que serve a vários módulos fica em `src/compartilhado/`, com as mesmas camadas:

```
src/compartilhado/
  dominio/          formatacao.ts (reais, datas), arquivos.ts, usuario.ts
  aplicacao/        portas.ts (SessaoDoUsuario), resultado.ts
  infraestrutura/   sessaoDoAppAntigo.ts
  apresentacao/
    estilos/tema.css   cores, raios, espaços (tema claro e escuro)
    componentes/       Botao, Icone, Selo, ControleSegmentado, Janela, CampoDinheiro
    avisos.ts, navegador.ts, botaoVoltar.ts
```

## 3. Regra de dependência

As setas mostram **quem pode importar quem**. Nunca ao contrário.

```
apresentacao ──► aplicacao ──► dominio
                     ▲
infraestrutura ──────┘   (cumpre as portas de aplicacao/portas.ts)

montagem.ts / index.tsx ──► tudo   (o único lugar que junta Supabase + casos de uso)
```

- `dominio/` não importa nada de fora do domínio.
- `aplicacao/` não conhece Supabase, React nem o app antigo; só as **portas**.
- `infraestrutura/` é a única camada que usa o Supabase ou `@/ponte/appAntigo`.
- `apresentacao/` recebe os casos de uso prontos (pelo `index.tsx`) e nunca
  importa `infraestrutura/` nem a `ponte/` (os avisos passam por `compartilhado/apresentacao`).

Para conferir rapidamente:

```bash
grep -rn "infraestrutura\|@/ponte\|montagem" src/modulos/*/apresentacao   # deve dar vazio
grep -rn "infraestrutura\|@/ponte\|react" src/modulos/*/aplicacao          # deve dar vazio
```

## 4. SOLID, do jeito simples

| Letra | Princípio | Como aparece aqui |
|---|---|---|
| **S** | Responsabilidade única | Um caso de uso por arquivo; componentes só desenham; regras só calculam. |
| **O** | Aberto para extensão | Outro banco = outra implementação das portas, sem mexer em casos de uso nem na tela. |
| **L** | Substituição | Os testes trocam o Supabase por `portasFalsas.ts` e tudo funciona igual. |
| **I** | Interfaces enxutas | Cada caso de uso pede só as portas que usa: `Pick<PortasDoFinanceiro, 'doacoes' \| 'sessao'>`. |
| **D** | Inversão de dependência | Os casos de uso dependem de `portas.ts`; quem escolhe a implementação é `montagem.ts`. |

**Erros:** falhas esperadas (campo vazio, sem permissão) voltam como
`{ ok: false, mensagem }` (`Resultado`). Falhas inesperadas (sem internet)
são lançadas como erro e a tela mostra `Erro: ...`.

## 5. Visual

- Cores, raios e espaços vêm de `compartilhado/apresentacao/estilos/tema.css`
  (variáveis `--cor-*`). Nunca escreva uma cor solta num componente: use a variável,
  assim o tema escuro funciona sozinho.
- Use os componentes prontos: `Botao` (principal, marca, secundario, perigo),
  `BotaoIcone` (sempre com `rotulo`), `Selo`, `ControleSegmentado`, `Janela`.
- Ícones são SVG (`<Icone nome="lixeira" />`), não emoji.
- Ordem da tela: **resumo primeiro**, depois ações, depois detalhes.
- Valores em dinheiro usam `font-variant-numeric: tabular-nums` (classe `ui-numero`).

## 6. Convenções de nomes

- **Tudo em português**, com nomes que digam o que faz:
  `calcularSaldos`, `confirmarDoacao`, `JanelaDeDoar`, `aoClicarDoar`.
- **Funções** começam com verbo: `buscar`, `salvar`, `montar`, `formatar`, `abrir`.
- **Componentes** com letra maiúscula: `ResumoDoSaldo`, `ListaDeLancamentos`.
- **Eventos** recebidos por componentes começam com `ao`: `aoFechar`, `aoSalvar`.
- **Ganchos (hooks)** começam com `usar`: `usarDadosDoFinanceiro`.
  (O React recomenda `use...`; aqui usamos `usar...` pela regra do português.
  Mesmas regras: só chamar no topo do componente, nunca dentro de `if`.)
- **Testes** terminam em `.teste.ts` / `.teste.tsx`, ao lado do que testam.
- Campos que vêm do banco mantêm o nome da coluna (`anexo_url`, `criado_em`).

## 7. Passo a passo para migrar uma tela

1. Leia o arquivo antigo em `public/legado/` **e procure quem mexe nele**:
   `grep -n "nomeDaFuncao\|ROTAS.nome" public/legado/*.js index.html`.
   O `extras.js` e o `papeis.js` costumam "remendar" telas depois de prontas;
   esses remendos precisam entrar na versão nova.
2. Copie a estrutura de `src/modulos/financeiro/` para `src/modulos/<nome>/`.
3. **dominio/**: tipos e regras puras, com testes.
4. **aplicacao/**: `portas.ts` e um arquivo por caso de uso, com testes usando portas falsas.
5. **infraestrutura/**: implemente as portas (Supabase / ponte).
6. **montagem.ts** e **index.tsx**; chame `iniciarModulo...()` no `src/main.tsx`.
7. **apresentacao/**: componentes, janelas e a tela, usando `compartilhado/apresentacao`.
8. Remova do arquivo antigo **só** o que foi migrado (veja `public/legado/setores-e-drive.js`).
9. `npm run checar && npm test && npm run build`, e teste no celular
   (inclusive o botão **voltar** com uma janela aberta).
10. Atualize a tabela abaixo.

## 8. Situação da migração

| Área | Arquivo antigo | Situação |
|---|---|---|
| Financeiro | `financeiro.js` | ✅ Migrado (Clean Architecture + visual novo) |
| Inventário | `inventario.js` | ✅ Migrado (mesmo padrão do Financeiro) |
| Papéis de setor / Drive | `setores-e-drive.js` | ⏳ Infraestrutura (permissões, Drive, Painel de ADMs); sai na Etapa 11 |
| Escala | `escala.js` | ⏳ |
| Membros | `membros.js` | ⏳ |
| Academia | `academia.js` | ✅ Migrada (seções, Drive, importação) |
| Avisos / Central | `avisos.js`, `central.js` | ⏳ |
| Ensaios | `ensaio.js` | ✅ Migrado (presença + cronômetro) |
| Músicas cantadas | `cantadas.js`, `temp-acervo.js` | ✅ Migrada (+ ponte p/ hinários) |
| Cantor Cristão / Harpa / HCC | `cantor.js`, `harpa.js`, `hinos.js`, `harpa_data.js` | ⏳ |
| Culto / Setlist | `culto.js` | ⏳ |
| Cifras / Tom / Vozes | `cifras.js`, `tom-audio.js`, `dsp_core.js`, `vozes.js` | ⏳ |
| Extras (vários remendos) | `extras.js` | ⏳ se desfaz conforme as telas migram |
| Perfil | `index.html` (scripts embutidos) | ✅ Migrado (foto, dados/função, tamanho da letra, modo escuro, notificações, versão; troca de senha ainda abre a janela antiga) |
| Login, menu, admin | `index.html` (scripts embutidos) | ⏳ por último, junto com o React Router |
| Notificações / Push / Telegram | `push.js`, `telegram.js` | ⏳ (Telegram → fase de ADM) |
| Sincronização / offline | `sync.js`, `sw.js` | 🔄 service worker em `src/sw.ts` (PWA); `sync.js` → Etapa 11 |

## 9. Antes de publicar uma versão

- O cache do service worker é **automático**: o `scripts/build-sw.mjs` lista o
  que o build gerou com uma revisão por arquivo, então **não há mais `CACHE`
  nem lista `CORE` para atualizar na mão**. Os celulares recebem a versão nova
  sozinhos (o SW se atualiza e a página recarrega uma vez).
- O `APP_V` no `index.html` continua, mas agora é só um **rótulo de versão**
  para mostrar na tela (perfil / "sobre"); não controla mais o cache.
- O service worker é `src/sw.ts` (não mais `public/sw.js`). Ao mudar as regras
  de cache ou o Web Push, edite lá.
