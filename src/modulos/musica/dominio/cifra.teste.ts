import { describe, expect, it } from 'vitest';
import { limparCifraHtml, realcarCifraTexto, renderizarCifra } from './cifra';

describe('realcarCifraTexto', () => {
  it('marca uma linha só de acordes com .ch', () => {
    const r = realcarCifraTexto('C  G  Am  F');
    expect(r).toContain('<span class="ch">C  G  Am  F</span>');
  });

  it('pinta [acorde] no meio da letra com .cf-ac', () => {
    const r = realcarCifraTexto('Louvai [C]ao Senhor');
    expect(r).toContain('<span class="cf-ac">[C]</span>');
    expect(r).toContain('Louvai ');
  });

  it('não pinta colchete que não é acorde', () => {
    const r = realcarCifraTexto('cantai [refrão] alegres');
    expect(r).not.toContain('cf-ac');
    expect(r).toContain('[refrão]');
  });

  it('escapa HTML da letra', () => {
    expect(realcarCifraTexto('a < b & c')).toContain('a &lt; b &amp; c');
  });
});

describe('renderizarCifra', () => {
  it('texto vazio vira string vazia', () => {
    expect(renderizarCifra('')).toBe('');
    expect(renderizarCifra(undefined)).toBe('');
  });

  it('cifra em texto puro passa pelo realce', () => {
    expect(renderizarCifra('[G]teste')).toContain('cf-ac');
  });

  it('cifra em HTML é limpa e pintada', () => {
    const r = renderizarCifra('<div>C G Am</div>');
    expect(r).toContain('<span class="ch">');
  });
});

describe('limparCifraHtml', () => {
  it('remove script e mantém formatação', () => {
    const r = limparCifraHtml('<b>oi</b><script>alert(1)</script>');
    expect(r).toContain('<b>oi</b>');
    expect(r.toLowerCase()).not.toContain('script');
  });

  it('desembrulha tags não permitidas preservando o texto', () => {
    const r = limparCifraHtml('<section>abc</section>');
    expect(r).toContain('abc');
    expect(r.toLowerCase()).not.toContain('section');
  });
});
