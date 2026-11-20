# Ministério de Música IBNM — App

App (PWA) do Ministério de Música da IBNM: hinários, cifras, escala, setlist,
membros, avisos, financeiro e mais. Dados no **Supabase**, publicado no **GitHub Pages**.

> 🚧 **Em migração para React + TypeScript.** O app antigo continua funcionando
> enquanto cada tela é reescrita. Veja [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Como rodar no computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm install        # só na primeira vez
npm run dev        # abre em http://localhost:8013
```

## Comandos

| Comando           | O que faz                                              |
|-------------------|--------------------------------------------------------|
| `npm run dev`     | Roda o app no computador, atualizando ao salvar        |
| `npm test`        | Roda os testes automáticos                             |
| `npm run checar`  | Confere os tipos do TypeScript (acha erros sem rodar)  |
| `npm run build`   | Gera a versão final na pasta `dist/`                   |
| `npm run preview` | Abre a versão final (`dist/`) para conferir            |

## Como publicar

É só dar `git push` na `main`. O GitHub Actions roda os testes, gera o `dist/`
e publica sozinho (arquivo `.github/workflows/publicar.yml`).

> Configuração única no GitHub: **Settings → Pages → Source → "GitHub Actions"**.

## Pastas

```
src/              código novo (React + TypeScript) — veja docs/ARQUITETURA.md
public/           copiado sem mudanças para o site final
  legado/         código antigo (JavaScript), sendo migrado aos poucos
  sw.js           service worker (funcionar sem internet + notificações)
index.html        página principal (ainda contém parte do app antigo)
banco/            scripts SQL para rodar no Supabase (SQL Editor)
docs/             documentação e anotações das versões antigas
scripts-antigos/  scripts Python dos "lotes" antigos (não rodar de novo)
```
