import { describe, expect, it } from 'vitest';
import {
  contarPorOrigem,
  contarSemCifra,
  etiquetasDe,
  FILTROS_INICIAIS,
  filtrarMusicas,
  letraInicial,
  letrasComMusica,
  normalizarTexto,
  temasDe,
} from './lista';
import type { MusicaDoCadastro } from './tipos';

const MUSICAS: MusicaDoCadastro[] = [
  { id: '1', titulo: 'Óh Quão Lindo', artista: 'Fernandinho', tema: 'Adoração', cifra: '<b>C</b>', letra: 'esse nome' },
  { id: '2', titulo: 'Agnus Dei', artista: 'Michael W. Smith', tema: 'Ceia', origem: 'telegram', audios: [{ nome: 'a', url: 'u' }] },
  { id: '3', titulo: 'Bondade de Deus', artista: 'Isaias Saad', tema: 'Adoração', youtube: 'https://y' },
];

describe('lista de músicas', () => {
  it('normaliza tirando acentos e pontuação', () => {
    expect(normalizarTexto('Óh, Quão  Lindo!')).toBe('oh quao lindo');
    expect(letraInicial('Óh Quão')).toBe('O');
    expect(letraInicial('')).toBe('#');
  });

  it('conta por origem (sem origem = culto)', () => {
    expect(contarPorOrigem(MUSICAS)).toEqual({ todos: 3, culto: 2, telegram: 1 });
  });

  it('lista temas e letras iniciais', () => {
    expect(temasDe(MUSICAS)).toEqual(['Adoração', 'Ceia']);
    expect([...letrasComMusica(MUSICAS)].sort()).toEqual(['A', 'B', 'O']);
  });

  it('sem filtros, devolve tudo em ordem alfabética', () => {
    expect(filtrarMusicas(MUSICAS, FILTROS_INICIAIS).map((m) => m.id)).toEqual(['2', '3', '1']);
  });

  it('filtra por origem, tema e letra', () => {
    expect(filtrarMusicas(MUSICAS, { ...FILTROS_INICIAIS, origem: 'telegram' }).map((m) => m.id)).toEqual(['2']);
    expect(filtrarMusicas(MUSICAS, { ...FILTROS_INICIAIS, tema: 'Adoração' }).map((m) => m.id)).toEqual(['3', '1']);
    expect(filtrarMusicas(MUSICAS, { ...FILTROS_INICIAIS, letra: 'O' }).map((m) => m.id)).toEqual(['1']);
  });

  it('busca por várias palavras no título, artista e letra, sem acento', () => {
    expect(filtrarMusicas(MUSICAS, { ...FILTROS_INICIAIS, busca: 'quao' }).map((m) => m.id)).toEqual(['1']);
    expect(filtrarMusicas(MUSICAS, { ...FILTROS_INICIAIS, busca: 'isaías deus' }).map((m) => m.id)).toEqual(['3']);
    expect(filtrarMusicas(MUSICAS, { ...FILTROS_INICIAIS, busca: 'esse nome' }).map((m) => m.id)).toEqual(['1']);
    expect(filtrarMusicas(MUSICAS, { ...FILTROS_INICIAIS, busca: 'xyz' })).toEqual([]);
  });

  it('monta etiquetas e conta sem cifra', () => {
    expect(etiquetasDe(MUSICAS[0])).toEqual(['cifra', 'letra']);
    expect(etiquetasDe(MUSICAS[1])).toEqual(['áudio']);
    expect(etiquetasDe({ id: 'x', titulo: 'x', cifra: '<b> </b>' })).toEqual([]);
    expect(contarSemCifra(MUSICAS)).toBe(2);
  });
});
