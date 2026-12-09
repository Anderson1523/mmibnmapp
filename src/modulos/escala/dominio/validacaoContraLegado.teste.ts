/**
 * VALIDAÇÃO CRUZADA: o domínio novo dá o mesmo resultado que o escala.js
 * antigo? Carregamos o arquivo legado de verdade (public/legado/escala.js)
 * e comparamos, dia a dia ao longo de um ano, o "culto desta semana" e as
 * datas de cada linha.
 * (Inclui data ISO "2026-06-28": o bug antigo foi corrigido nos dois lados.)
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { datasDasLinhas, indiceDaSemana } from './datas';
import type { Escala } from './tipos';

// Os testes rodam a partir da raiz do projeto.
const CAMINHO = resolve(process.cwd(), 'public/legado/escala.js');

/** Escala com datas "dd/mm" sem ano (como a planilha real), com virada de ano. */
function escalaDdMm(): Escala {
  const linhas = [];
  const inicio = new Date(2026, 9, 4); // 04/10/2026, domingo
  for (let i = 0; i < 20; i++) {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + 7 * i);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    linhas.push({ celulas: { Data: `${dd}/${mm}`, Evento: 'CULTO', Vocal: 'Ana / Beto' } });
  }
  return { colunas: ['Data', 'Evento', 'Vocal'], linhas };
}

/** Escala com meses por extenso e só com período gravado em parte das linhas. */
function escalaMista(): Escala {
  return {
    colunas: ['Dia / Data', 'Culto', 'Piano'],
    linhas: [
      { celulas: { 'Dia / Data': '7 de junho', Culto: 'Noite', Piano: 'Caio' } },
      { celulas: { 'Dia / Data': '14-Jun', Culto: 'Noite', Piano: '' } },
      { periodoInicio: '2026-06-15T00:01:00', celulas: { 'Dia / Data': '', Culto: 'Noite', Piano: 'x' } },
      { celulas: { 'Dia / Data': '2026-06-28', Culto: 'Noite', Piano: 'Davi' } },
      { celulas: { 'Dia / Data': '05/07/26', Culto: 'Noite', Piano: 'Davi' } },
    ],
  };
}

type Global = Record<string, unknown>;
const g = globalThis as unknown as Global;

/** Carrega o escala.js com a escala `E` e devolve as funções que ele expõe. */
function carregarLegado(E: Escala) {
  g.escalaAtiva = () => E;
  g.linhaVigenteIdx = () => -1; // a reserva antiga (período) é testada à parte
  g.importarEscala = () => {};
  g.ROTAS = undefined;
  new Function(readFileSync(CAMINHO, 'utf-8'))();
  const w = window as unknown as Global;
  return {
    vigente: () => (g.linhaVigenteIdx as () => number)(),
    dataDaLinha: (i: number) => (w.__escLinhaInfo as (i: number) => { dt: Date | null } | null)(i)?.dt ?? null,
  };
}

describe('validação cruzada com o escala.js antigo', () => {
  afterAll(() => vi.useRealTimers());

  for (const [nome, criar] of [
    ['dd/mm sem ano', escalaDdMm],
    ['formatos mistos', escalaMista],
  ] as const) {
    it(`${nome}: mesmo culto da semana e mesmas datas em 365 dias`, () => {
      const E = criar();
      const legado = carregarLegado(E);
      let comparacoes = 0;
      let semanasAchadas = 0;
      const divergencias: string[] = [];
      for (let dia = 0; dia < 365; dia++) {
        const agora = new Date(2026, 4, 1 + dia, 10);
        vi.useFakeTimers();
        vi.setSystemTime(agora);
        const novo = indiceDaSemana(E, agora);
        const antigo = legado.vigente();
        if (antigo >= 0) semanasAchadas++;
        // O legado cai na reserva (-1 aqui) quando não acha pela data.
        if (antigo >= 0 && novo !== antigo) divergencias.push(`${agora.toDateString()}: ${novo} ≠ ${antigo}`);
        const datas = datasDasLinhas(E, agora);
        E.linhas.forEach((_, i) => {
          const a = legado.dataDaLinha(i);
          if ((a?.getTime() ?? null) !== (datas[i]?.getTime() ?? null))
            divergencias.push(`${agora.toDateString()} linha ${i}: ${datas[i]} ≠ ${a}`);
          comparacoes++;
        });
        vi.useRealTimers();
      }
      expect(divergencias).toEqual([]);
      expect(comparacoes).toBeGreaterThan(1000);
      // Garante que o teste comparou de verdade (o legado achou a semana em muitos dias).
      expect(semanasAchadas).toBeGreaterThan(20);
    });
  }
});
