import { describe, expect, it } from 'vitest';
import { estatisticasDaMusica, estatisticasGerais } from './estatisticas';
import { derivarTodos, filtrar, filtrosAtivos, FILTROS_VAZIOS, opcoesDoCampo } from './registro';
import { cultoDe, eventoDe, formatarData, lerData, letraInicial, tituloLimpo } from './texto';
import type { RegistroCantado } from './tipos';

const semTema = () => '';

describe('leitura de data', () => {
  it('pega a última data quando há várias (ex.: virada de ano)', () => {
    expect(formatarData(lerData({ m: 'X', d: '31/12\n01/01/2026' }))).toBe('01/01/2026');
  });
  it('sem data reconhecível devolve null', () => {
    expect(lerData({ m: 'X', d: 'sábado' })).toBeNull();
  });
});

describe('culto e evento', () => {
  it('culto regular quando só diz "Culto da Noite"', () => {
    const r: RegistroCantado = { m: 'X', e: 'Culto da Noite' };
    expect(cultoDe(r)).toBe('Culto da Noite');
    expect(eventoDe(r)).toBe('Culto regular');
  });
  it('tira o evento dos parênteses', () => {
    const r: RegistroCantado = { m: 'X', e: 'Culto (Santa Ceia)' };
    expect(eventoDe(r)).toBe('Santa Ceia');
  });
});

describe('letra inicial', () => {
  it('ignora número do começo e normaliza', () => {
    expect(letraInicial({ m: '560 - Álvora' })).toBe('A');
    expect(letraInicial({ m: '"É Natal"' })).toBe('E');
    expect(letraInicial({ m: '123' })).toBe('#');
  });
  it('tituloLimpo remove o número', () => {
    expect(tituloLimpo('560 - Música')).toBe('Música');
  });
});

const REGISTROS: RegistroCantado[] = [
  { m: 'Bondade de Deus', a: 'Isaías Saad', e: 'Culto da Noite', d: '05/01/2026', di: 'Domingo' },
  { m: 'Bondade de Deus', a: 'Isaías Saad', e: 'Culto (Santa Ceia)', d: '12/01/2026', di: 'Domingo' },
  { m: 'Aclame ao Senhor', a: 'Diante do Trono', e: 'Culto da Noite', d: '05/01/2026', di: 'Domingo' },
];

describe('filtrar e ordenar', () => {
  const derivados = derivarTodos(REGISTROS, semTema);

  it('busca por texto em vários campos', () => {
    expect(filtrar(derivados, { ...FILTROS_VAZIOS, busca: 'isaias' })).toHaveLength(2);
  });
  it('filtra por letra', () => {
    expect(filtrar(derivados, { ...FILTROS_VAZIOS, letra: 'A' })).toHaveLength(1);
  });
  it('ordem "mais cantadas" coloca a repetida na frente', () => {
    const r = filtrar(derivados, { ...FILTROS_VAZIOS, ordem: 'mais' });
    expect(r[0].registro.m).toBe('Bondade de Deus');
  });
  it('conta os filtros ativos', () => {
    expect(filtrosAtivos({ ...FILTROS_VAZIOS, letra: 'A', busca: 'x' })).toBe(2);
  });
  it('lista as opções de um campo com contagem', () => {
    const opcoes = opcoesDoCampo(derivados, 'artista');
    expect(opcoes).toContainEqual({ valor: 'Isaías Saad', contagem: 2 });
  });
});

describe('estatísticas', () => {
  it('conta ocorrências e última vez de uma música', () => {
    const derivados = derivarTodos(REGISTROS, semTema);
    const est = estatisticasDaMusica(derivados, 'Bondade de Deus');
    expect(est?.total).toBe(2);
    expect(est?.ultimaVez).toBe('12/01/2026');
    expect(est?.ocorrencias[0].cultoEvento).toContain('Santa Ceia');
  });
  it('geral: total e barras dos 6 meses somam certo', () => {
    const derivados = derivarTodos(REGISTROS, semTema);
    const geral = estatisticasGerais(derivados, new Date(2026, 0, 20));
    expect(geral.total).toBe(3);
    expect(geral.totalDoMes).toBe(3);
    expect(geral.porMes).toHaveLength(6);
    expect(geral.porMes[5].quantidade).toBe(3); // janeiro/2026
  });
});
