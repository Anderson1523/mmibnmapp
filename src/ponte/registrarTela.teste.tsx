/**
 * registrarTela marca a seção de permissões em cada abertura, como o
 * papeis.js fazia: sem isso um ADM secundário "herdava" a seção da tela
 * anterior (ex.: liberado só na Escala e vendo botões de ADM em Músicas).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { registrarTela } from './registrarTela';

type Janela = Record<string, unknown>;
const w = window as unknown as Janela;
const g = globalThis as unknown as Janela;

describe('registrarTela marca a seção', () => {
  afterEach(() => {
    delete g.ROTAS;
    delete w.__secAtual;
  });

  it('usa a tabela do papeis.js e zera nas páginas sem seção', () => {
    const rotas: Record<string, () => string> = {};
    g.ROTAS = rotas;
    const Vazia = () => null;
    registrarTela('favoritos', Vazia);
    registrarTela('cantor', Vazia);
    registrarTela('inicio', Vazia);
    registrarTela('financeiro', Vazia, { secao: 'financeiro' });

    rotas.favoritos();
    expect(w.__secAtual).toBe('musicas');
    rotas.cantor();
    expect(w.__secAtual).toBe('hinos');
    rotas.inicio();
    expect(w.__secAtual).toBe('');
    rotas.financeiro();
    expect(w.__secAtual).toBe('financeiro');
  });
});
