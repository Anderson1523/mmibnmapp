import { describe, expect, it } from 'vitest';
import { infoDoTom, passoCurto, transporAcorde, transporNota } from './acordes';

describe('transporNota', () => {
  it('sobe e desce meios-tons, virando a oitava', () => {
    expect(transporNota('C', 2, false)).toBe('D');
    expect(transporNota('C', 1, false)).toBe('C#');
    expect(transporNota('C', -1, false)).toBe('B'); // vira a oitava
    expect(transporNota('B', 1, false)).toBe('C');
    expect(transporNota('E', 1, false)).toBe('F');
    expect(transporNota('G', 2, false)).toBe('A');
  });
  it('escolhe sustenido ou bemol conforme pedido', () => {
    expect(transporNota('C', 1, true)).toBe('Db');
    expect(transporNota('A', 1, false)).toBe('A#');
    expect(transporNota('A', 1, true)).toBe('Bb');
  });
  it('entende bemois e sustenidos equivalentes na entrada', () => {
    expect(transporNota('Db', 0, false)).toBe('C#');
    expect(transporNota('Bb', 2, false)).toBe('C');
  });
  it('nota desconhecida volta como está', () => {
    expect(transporNota('H', 2, false)).toBe('H');
  });
});

describe('transporAcorde', () => {
  it('preserva o sufixo do acorde', () => {
    expect(transporAcorde('D7', 2, false)).toBe('E7');
    expect(transporAcorde('Am', 2, false)).toBe('Bm');
    expect(transporAcorde('Gsus4', 2, false)).toBe('Asus4');
    expect(transporAcorde('Cmaj7', 2, false)).toBe('Dmaj7');
  });
  it('transpõe os dois lados da barra (acorde/baixo)', () => {
    expect(transporAcorde('C/E', 2, false)).toBe('D/F#');
    expect(transporAcorde('G/B', 2, true)).toBe('A/Db');
  });
  it('mantém os parênteses', () => {
    expect(transporAcorde('(G)', 2, false)).toBe('(A)');
    expect(transporAcorde('(D7)', 1, false)).toBe('(D#7)');
  });
  it('sobe acorde com sustenido viram a nota certa', () => {
    expect(transporAcorde('G#', 1, false)).toBe('A');
    expect(transporAcorde('F#m7', 1, false)).toBe('Gm7');
  });
  it('voltar ao original é inverso (ida e volta)', () => {
    expect(transporAcorde(transporAcorde('Am7', 5, false), -5, false)).toBe('Am7');
  });
});

describe('infoDoTom', () => {
  it('sem deslocamento, decide o bemol pelo tom original', () => {
    expect(infoDoTom({ tom: 'G' }, 0)).toEqual({ tom: 'G', bemois: false });
    expect(infoDoTom({ tom: 'F' }, 0)).toEqual({ tom: 'F', bemois: true });
    expect(infoDoTom({ tom: 'Bb' }, 0)).toEqual({ tom: 'Bb', bemois: true });
    expect(infoDoTom({ tom: 'Dm' }, 0)).toEqual({ tom: 'Dm', bemois: true });
    expect(infoDoTom({ tom: 'Em' }, 0)).toEqual({ tom: 'Em', bemois: false });
  });
  it('com deslocamento, escolhe a grafia do novo tom', () => {
    expect(infoDoTom({ tom: 'C' }, 2)).toEqual({ tom: 'D', bemois: false });
    expect(infoDoTom({ tom: 'C' }, 1)).toEqual({ tom: 'Db', bemois: true }); // Db, não C#
    expect(infoDoTom({ tom: 'C' }, 3)).toEqual({ tom: 'Eb', bemois: true }); // Eb, não D#
    // C+5 → F: as duas grafias são "F", então o legado não marca bemol (mantido igual).
    expect(infoDoTom({ tom: 'C' }, 5)).toEqual({ tom: 'F', bemois: false });
  });
  it('tom vazio não quebra', () => {
    expect(infoDoTom({}, 0).tom).toBe('C');
  });
});

describe('passoCurto', () => {
  it('reduz ao caminho mais curto (−5..+6)', () => {
    expect(passoCurto(7)).toBe(-5);
    expect(passoCurto(8)).toBe(-4);
    expect(passoCurto(6)).toBe(6);
    expect(passoCurto(-7)).toBe(5);
    expect(passoCurto(0)).toBe(0);
    expect(passoCurto(12)).toBe(0);
  });
});
