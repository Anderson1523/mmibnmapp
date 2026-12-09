import { describe, expect, it } from 'vitest';
import { aniversariantes, linkDeParabens, mesDiaDoAniversario } from './aniversarios';

const AGORA = new Date(2026, 5, 10, 15); // 10/06/2026

describe('aniversários', () => {
  it('29/02 vira 28/02 em ano não bissexto', () => {
    expect(mesDiaDoAniversario('1990-02-29', 2026)).toBe('02-28');
    expect(mesDiaDoAniversario('1990-02-29', 2028)).toBe('02-29');
  });

  it('acha os de hoje e dos próximos dias, em ordem', () => {
    const usuarios = [
      { id: '1', nome: 'Ana', nasc: '1990-06-12' },
      { id: '2', nome: 'Beto', nasc: '1985-06-10' },
      { id: '3', nome: 'Caio' },
      { id: '4', nome: 'Davi', nasc: '2000-12-01' },
    ];
    expect(aniversariantes(usuarios, 0, AGORA).map((a) => a.usuario.nome)).toEqual(['Beto']);
    expect(aniversariantes(usuarios, 7, AGORA).map((a) => [a.usuario.nome, a.emDias])).toEqual([
      ['Beto', 0],
      ['Ana', 2],
    ]);
  });

  it('monta o link de parabéns só com WhatsApp válido', () => {
    expect(linkDeParabens({ id: '1', nome: 'Ana Souza', wpp: true, tel: '(85) 99999-0000' })).toBe(
      `https://wa.me/5585999990000?text=${encodeURIComponent('Feliz aniversário, Ana! 🎉 Que Deus te abençoe!')}`,
    );
    expect(linkDeParabens({ id: '1', nome: 'Ana', wpp: false, tel: '85999990000' })).toBe('');
    expect(linkDeParabens({ id: '1', nome: 'Ana', wpp: true, tel: '9999' })).toBe('');
  });
});
