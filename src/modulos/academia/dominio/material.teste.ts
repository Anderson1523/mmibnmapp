import { describe, expect, it } from 'vitest';
import { materiaisDaSecao } from './material';
import { detectarTipoPelaUrl, idDoDrive, ordenarMateriais, podeTocarNoApp, tipoDoArquivo, validarMaterial } from './material';
import type { Material } from './tipos';

describe('tipo pela URL', () => {
  it('reconhece YouTube, PDF/Drive e link', () => {
    expect(detectarTipoPelaUrl('https://youtu.be/abc')).toBe('youtube');
    expect(detectarTipoPelaUrl('https://x.com/a.pdf')).toBe('pdf');
    expect(detectarTipoPelaUrl('https://drive.google.com/file/d/ABC/view')).toBe('pdf');
    expect(detectarTipoPelaUrl('https://site.com/aula')).toBe('link');
  });
});

describe('tipo do arquivo', () => {
  it('olha o tipo e a extensão', () => {
    expect(tipoDoArquivo({ type: 'video/mp4' })).toBe('video');
    expect(tipoDoArquivo({ name: 'aula.mp3' })).toBe('audio');
    expect(tipoDoArquivo({ name: 'apostila.pdf' })).toBe('pdf');
  });
});

describe('Drive e preview', () => {
  it('extrai o id do Drive e decide se toca no app', () => {
    const pdf: Material = { id: '1', secao: 'piano', tipo: 'pdf', titulo: 'x', url: 'https://drive.google.com/file/d/ABCDEFGHIJKLMNOPQRSTUV/view', ordem: 0 };
    expect(idDoDrive(pdf.url)).toBe('ABCDEFGHIJKLMNOPQRSTUV');
    expect(podeTocarNoApp(pdf)).toBe(true);
    const link: Material = { id: '2', secao: 'piano', tipo: 'link', titulo: 'y', url: 'https://site.com', ordem: 1 };
    expect(podeTocarNoApp(link)).toBe(false);
  });
});

describe('ordenação e filtro', () => {
  const materiais: Material[] = [
    { id: 'a', secao: 'piano', tipo: 'link', titulo: 'A', url: 'u', ordem: 2 },
    { id: 'b', secao: 'piano', tipo: 'link', titulo: 'B', url: 'u', ordem: 0 },
    { id: 'c', secao: 'bateria', tipo: 'link', titulo: 'C', url: 'u', ordem: 1 },
  ];
  it('ordena por ordem (global)', () => {
    expect(ordenarMateriais(materiais).map((m) => m.id)).toEqual(['b', 'c', 'a']);
  });
  it('filtra por seção', () => {
    expect(materiaisDaSecao(materiais, 'piano').map((m) => m.id)).toEqual(['b', 'a']);
  });
});

describe('validação', () => {
  it('exige título e URL válida', () => {
    expect(validarMaterial(' ', 'https://x.com/a', 'link')).toBe('Informe o título.');
    expect(validarMaterial('Aula', 'ftp://x', 'link')).toBe('Informe uma URL válida (começando com https://).');
    expect(validarMaterial('Aula', 'https://x.com/a', 'link')).toBe('');
  });
  it('exige um endereço de YouTube reconhecível quando o tipo é youtube', () => {
    expect(validarMaterial('Aula', 'https://youtube.com/canal', 'youtube')).toContain('YouTube');
    expect(validarMaterial('Aula', 'https://youtu.be/abc123', 'youtube')).toBe('');
  });
});
