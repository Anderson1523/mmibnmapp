import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ehSetlistExtra, escolherSetlist, limiteDaFila, normalizarSetlist } from './setlist';
import type { LeituraDoCulto } from './tipos';

/** Leitura falsa: tudo existe, e a config é injetada por teste. */
function leituraFalsa(config: Record<string, unknown>): LeituraDoCulto {
  return {
    config: () => config,
    playlistLegada: () => null,
    hinoCantor: (n) => ({ n, titulo: 'Hino ' + n }),
    hinoHarpa: (n) => ({ n, titulo: 'Harpa ' + n }),
    hinoHcc: (n) => ({ n, titulo: 'HCC ' + n }),
    musica: (id) => ({ id, titulo: 'Música ' + id }),
  };
}

describe('ehSetlistExtra', () => {
  it('reconhece rascunhos (slx_) e programados (slq_)', () => {
    expect(ehSetlistExtra('slx_abc')).toBe(true);
    expect(ehSetlistExtra('slq_2026-01')).toBe(true);
    expect(ehSetlistExtra('setlist')).toBe(false);
    expect(ehSetlistExtra('')).toBe(false);
  });
});

describe('normalizarSetlist', () => {
  it('limpa os campos e remove itens inexistentes', () => {
    const leitura: LeituraDoCulto = {
      ...leituraFalsa({}),
      musica: (id) => (id === 'existe' ? { id, titulo: 'ok' } : null),
    };
    const sl = normalizarSetlist(
      { inicio: '2026-01-01xxxx', itens: ['existe', 'sumiu'], tema: 'T', nao: 1 },
      'setlist',
      leitura,
    );
    expect(sl).not.toBeNull();
    expect(sl!.inicio).toBe('2026-01-01');
    expect(sl!.itens).toEqual(['existe']);
    expect(sl!.chave).toBe('setlist');
  });

  it('devolve null se não houver lista de itens', () => {
    expect(normalizarSetlist({ inicio: '2026-01-01' }, 'setlist', leituraFalsa({}))).toBeNull();
    expect(normalizarSetlist(null, 'setlist', leituraFalsa({}))).toBeNull();
  });
});

describe('escolherSetlist (virada por data)', () => {
  beforeEach(() => vi.useFakeTimers().setSystemTime(new Date(2026, 0, 15)));
  afterEach(() => vi.useRealTimers());

  it('devolve a semana atual quando só há setlist', () => {
    const leitura = leituraFalsa({ setlist: { inicio: '2026-01-12', fim: '2026-01-18', itens: ['cc:1'] } });
    const sl = escolherSetlist('', leitura);
    expect(sl?.chave).toBe('setlist');
    expect(sl?.itens).toEqual(['cc:1']);
  });

  it('a próxima vira a atual quando a data de início dela já chegou', () => {
    const leitura = leituraFalsa({
      setlist: { inicio: '2026-01-05', fim: '2026-01-11', itens: ['cc:1'] },
      setlist_prox: { inicio: '2026-01-12', fim: '2026-01-18', itens: ['cc:2'] },
    });
    // hoje é 15/01: a próxima (início 12) já vale como "esta semana"
    expect(escolherSetlist('', leitura)?.itens).toEqual(['cc:2']);
  });

  it('qual="prox" pega o próximo da FILA (slq_) por data', () => {
    const leitura = leituraFalsa({
      setlist: { inicio: '2026-01-12', fim: '2026-01-18', itens: ['cc:1'] },
      slq_a: { inicio: '2026-02-01', fim: '2026-02-07', itens: ['hr:9'] },
      slq_b: { inicio: '2026-01-25', fim: '2026-01-31', itens: ['hcc:3'] },
    });
    // sem setlist_prox: a próxima é a da fila mais próxima por data (25/01)
    expect(escolherSetlist('prox', leitura)?.itens).toEqual(['hcc:3']);
  });

  it('abre um setlist extra pela chave', () => {
    const leitura = leituraFalsa({ slx_r1: { inicio: '2026-03-01', fim: '2026-03-07', itens: ['cc:7'], nome: 'Ensaio' } });
    const sl = escolherSetlist('slx_r1', leitura);
    expect(sl?.nome).toBe('Ensaio');
    expect(sl?.itens).toEqual(['cc:7']);
  });
});

describe('limiteDaFila', () => {
  beforeEach(() => vi.useFakeTimers().setSystemTime(new Date(2026, 0, 15)));
  afterEach(() => vi.useRealTimers());

  it('é o domingo da semana seguinte ao fim do setlist atual', () => {
    const leitura = leituraFalsa({ setlist: { inicio: '2026-01-12', fim: '2026-01-18', itens: [] } });
    // fim 18/01 (domingo) + 7 dias = 25/01
    expect(limiteDaFila(leitura)).toBe('2026-01-25');
  });
});
