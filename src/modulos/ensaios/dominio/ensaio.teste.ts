import { describe, expect, it } from 'vitest';
import { adicionarMusica, alternarPresenca, criarEnsaio, formatarCronometro, formatarDataDoEnsaio, removerMusica, somarTempo } from './ensaio';
import type { Ensaio } from './tipos';

function ensaioBase(): Ensaio[] {
  return [{ id: 'e1', data: '2026-11-20', nome: 'Louvores', presentes: [], musicas: [{ n: 'Música A', ms: 1000 }] }];
}

describe('presença', () => {
  it('marca e desmarca sem alterar o original', () => {
    const lista = ensaioBase();
    const comPresenca = alternarPresenca(lista, 'e1', 'ana@x.com');
    expect(comPresenca[0].presentes).toEqual(['ana@x.com']);
    expect(lista[0].presentes).toEqual([]); // original intacto
    expect(alternarPresenca(comPresenca, 'e1', 'ana@x.com')[0].presentes).toEqual([]);
  });
});

describe('músicas', () => {
  it('adiciona apara o nome e ignora vazio', () => {
    expect(adicionarMusica(ensaioBase(), 'e1', '  Música B ')[0].musicas).toHaveLength(2);
    expect(adicionarMusica(ensaioBase(), 'e1', '   ')[0].musicas).toHaveLength(1);
  });
  it('remove pelo índice', () => {
    expect(removerMusica(ensaioBase(), 'e1', 0)[0].musicas).toHaveLength(0);
  });
  it('soma tempo ao cronômetro', () => {
    expect(somarTempo(ensaioBase(), 'e1', 0, 2000)[0].musicas[0].ms).toBe(3000);
  });
});

describe('formatação', () => {
  it('cronômetro esconde a hora quando é zero', () => {
    expect(formatarCronometro(65000)).toBe('01:05');
    expect(formatarCronometro(3661000)).toBe('01:01:01');
  });
  it('data no formato brasileiro', () => {
    expect(formatarDataDoEnsaio('2026-11-20')).toBe('20/11/2026');
    expect(formatarDataDoEnsaio('')).toBe('—');
  });
  it('criar ensaio começa vazio', () => {
    const ensaio = criarEnsaio('2026-11-20', '  Cordas ');
    expect(ensaio).toMatchObject({ data: '2026-11-20', nome: 'Cordas', presentes: [], musicas: [] });
    expect(ensaio.id).toBeTruthy();
  });
});
