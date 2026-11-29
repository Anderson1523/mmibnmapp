import { describe, expect, it } from 'vitest';
import { normalizarTom, transporTom } from './tom';

describe('normalizarTom', () => {
  it('normaliza entradas variadas', () => {
    expect(normalizarTom('g')).toBe('G');
    expect(normalizarTom('Bbm')).toBe('Bbm');
    expect(normalizarTom('F# menor')).toBe('F#m');
    expect(normalizarTom('xyz')).toBe('');
  });
});

describe('transporTom', () => {
  it('transpõe o rótulo do tom em meios-tons', () => {
    expect(transporTom('D', 2)).toBe('E');
    expect(transporTom('G', 1)).toBe('Ab');
    expect(transporTom('Em', 2)).toBe('F#m');
    expect(transporTom('C', -1)).toBe('B');
  });
});
