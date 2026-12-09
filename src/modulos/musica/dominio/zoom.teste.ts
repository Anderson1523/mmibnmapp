import { describe, expect, it } from 'vitest';
import { proximoZoom, ZOOM_MAX, ZOOM_MIN } from './zoom';

describe('proximoZoom', () => {
  it('aumenta e diminui pelo passo', () => {
    expect(proximoZoom(1, 1)).toBeCloseTo(1.12);
    expect(proximoZoom(1, -1)).toBeCloseTo(0.88);
  });
  it('reseta para 1 quando a direção é 0', () => {
    expect(proximoZoom(2.5, 0)).toBe(1);
  });
  it('respeita os limites', () => {
    expect(proximoZoom(ZOOM_MAX, 1)).toBe(ZOOM_MAX);
    expect(proximoZoom(ZOOM_MIN, -1)).toBe(ZOOM_MIN);
  });
});
