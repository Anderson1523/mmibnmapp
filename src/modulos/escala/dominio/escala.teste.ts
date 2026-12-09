import { describe, expect, it } from 'vitest';
import { lerData } from './datas';
import {
  apararColunas,
  filtrarCultos,
  formatarTitulo,
  funcoesDoUsuarioNaSemana,
  montarCultos,
  nomeNaCelula,
  nomesDaCelula,
} from './escala';
import { analisarEscala } from './inteligente';
import type { Escala } from './tipos';

// Quarta-feira, 10/06/2026: a semana vai de 08/06 a 14/06.
const AGORA = new Date(2026, 5, 10, 10);

const ESCALA: Escala = {
  colunas: ['Data', 'Dia', 'Evento', 'Vocal', 'Piano', 'Col 9'],
  linhas: [
    { celulas: { Data: '07/06', Dia: 'DOMINGO', Evento: 'CULTO DA NOITE', Vocal: 'Ana / Beto', Piano: 'x', 'Col 9': '' } },
    { celulas: { Data: '14/06', Dia: 'DOMINGO', Evento: 'CULTO DA NOITE', Vocal: 'Mariana e Caio', Piano: 'Ana', 'Col 9': '' } },
    { celulas: { Data: '21/06', Dia: 'DOMINGO', Evento: '', Vocal: 'a definir', Piano: '', 'Col 9': '' } },
  ],
};

describe('nomes e títulos', () => {
  it('separa os nomes da célula e ignora vazios', () => {
    expect(nomesDaCelula('Ana / Beto, Caio e Davi')).toEqual(['Ana', 'Beto', 'Caio', 'Davi']);
    expect(nomesDaCelula('x')).toEqual([]);
    expect(nomesDaCelula('A definir')).toEqual([]);
    expect(nomesDaCelula('Ana / -')).toEqual(['Ana']);
  });

  it('formata títulos mantendo preposições minúsculas', () => {
    expect(formatarTitulo('CULTO DA NOITE')).toBe('Culto da Noite');
    expect(formatarTitulo('MISSÕES')).toBe('Missões');
  });

  it('acha o usuário pelo nome completo ou primeiro nome inteiro', () => {
    expect(nomeNaCelula('Ana / Beto', 'Ana Souza')).toBe(true);
    expect(nomeNaCelula('Mariana', 'Ana Souza')).toBe(false);
    expect(nomeNaCelula('ÂNGELA', 'Angela Lima')).toBe(true);
    expect(nomeNaCelula('Ana', '')).toBe(false);
  });

  it('entende vários formatos de data', () => {
    expect(lerData('7 de junho')).toEqual({ d: 7, m: 5, a: null });
    expect(lerData('7-Jun-26')).toEqual({ d: 7, m: 5, a: 2026 });
    expect(lerData('31/12/2026')).toEqual({ d: 31, m: 11, a: 2026 });
    // Corrigido em relação ao legado (que lia 26/06/2007).
    expect(lerData('2026-06-07')).toEqual({ d: 7, m: 5, a: 2026 });
    expect(lerData('qualquer')).toBeNull();
  });
});

describe('cultos da escala', () => {
  it('esconde colunas genéricas vazias do fim', () => {
    expect(apararColunas(ESCALA).colunas).toEqual(['Data', 'Dia', 'Evento', 'Vocal', 'Piano']);
  });

  it('monta os cultos com semana vigente, passado e "você"', () => {
    const cultos = montarCultos(apararColunas(ESCALA), 'Ana Souza', AGORA);
    expect(cultos.map((c) => [c.vigente, c.passado, c.souEscalado])).toEqual([
      [false, true, true],
      [true, false, true],
      [false, false, false],
    ]);
    expect(cultos[1].evento).toBe('Culto da Noite');
    expect(cultos[2].evento).toBe('Culto');
    expect(cultos[1].funcoes).toEqual([
      { funcao: 'Vocal', pessoas: [{ nome: 'Mariana', souEu: false }, { nome: 'Caio', souEu: false }] },
      { funcao: 'Piano', pessoas: [{ nome: 'Ana', souEu: true }] },
    ]);
    expect(cultos[0].funcoes[1].pessoas).toEqual([]);
  });

  it('filtra Próximas (desde esta semana), Minhas e Todas', () => {
    const cultos = montarCultos(apararColunas(ESCALA), 'Ana Souza', AGORA);
    expect(filtrarCultos(cultos, 'proximas', AGORA).map((c) => c.indice)).toEqual([1, 2]);
    expect(filtrarCultos(cultos, 'minhas', AGORA).map((c) => c.indice)).toEqual([0, 1]);
    expect(filtrarCultos(cultos, 'todas', AGORA)).toHaveLength(3);
  });

  it('diz em que funções o usuário está nesta semana', () => {
    expect(funcoesDoUsuarioNaSemana(ESCALA, 'Ana Souza', AGORA)).toBe('Piano');
    expect(funcoesDoUsuarioNaSemana(ESCALA, 'Caio Lima', AGORA)).toBe('Vocal');
    expect(funcoesDoUsuarioNaSemana(ESCALA, 'Zeca', AGORA)).toBe('');
  });
});

describe('escala inteligente', () => {
  it('acha funções vazias, semanas seguidas e quem mais serviu', () => {
    const E: Escala = {
      colunas: ['Data', 'Evento', 'Vocal'],
      linhas: [
        { celulas: { Data: '24/05/2026', Evento: 'Culto', Vocal: 'Ana' } },
        { celulas: { Data: '31/05/2026', Evento: 'Culto', Vocal: 'Ana' } },
        { celulas: { Data: '07/06/2026', Evento: 'Culto', Vocal: 'Ana / Beto' } },
        { celulas: { Data: '14/06/2026', Evento: 'Culto', Vocal: '' } },
      ],
    };
    const analise = analisarEscala(E, AGORA)!;
    expect(analise.vazias.map((v) => v.funcao)).toEqual(['Vocal']);
    expect(analise.semanasSeguidas).toEqual([{ nome: 'Ana', quantidade: 3 }]);
    expect(analise.quemMaisServiu).toEqual([
      { nome: 'Ana', quantidade: 3 },
      { nome: 'Beto', quantidade: 1 },
    ]);
  });

  it('sem colunas, não há análise', () => {
    expect(analisarEscala({ colunas: [], linhas: [] }, AGORA)).toBeNull();
  });
});

describe('escalado no período (setlist)', () => {
  it('diz as funções no primeiro culto dentro das datas', async () => {
    const { funcoesDoUsuarioNoPeriodo } = await import('./escala');
    expect(funcoesDoUsuarioNoPeriodo(ESCALA, 'Ana Souza', '2026-06-08', '2026-06-14', AGORA)).toBe('Piano');
    expect(funcoesDoUsuarioNoPeriodo(ESCALA, 'Ana Souza', '2026-06-15', '2026-06-21', AGORA)).toBe('');
    expect(funcoesDoUsuarioNoPeriodo(ESCALA, 'Beto', '2026-06-01', '2026-06-30', AGORA)).toBe('Vocal');
  });
});
