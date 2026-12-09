import { describe, expect, it } from 'vitest';
import { criarPortasFalsas, MUSICA_EXEMPLO } from '../testes/portasFalsas';
import { criarCasosDeUsoDaMusica } from './casosDeUsoDaMusica';

describe('casos de uso da Música', () => {
  it('obtém a música pelo id', () => {
    const casos = criarCasosDeUsoDaMusica(criarPortasFalsas());
    expect(casos.obter('m1')).toEqual(MUSICA_EXEMPLO);
    expect(casos.obter('x')).toBeNull();
  });

  it('alterna favorito e devolve o estado', () => {
    const casos = criarCasosDeUsoDaMusica(criarPortasFalsas());
    expect(casos.ehFavorita('m1')).toBe(false);
    expect(casos.alternarFavorita('m1')).toBe(true);
    expect(casos.ehFavorita('m1')).toBe(true);
    expect(casos.alternarFavorita('m1')).toBe(false);
  });

  it('delega as ações de ADM/integração ao legado', () => {
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDaMusica(portas);
    casos.editarCifra('m1');
    casos.projetar('m1');
    casos.compartilharWhatsapp('m1', 'cifra');
    casos.iniciarAoVivo('m1', 'cifra');
    expect(portas.registro.acoes).toEqual(['editarCifra', 'projetar', 'whatsapp', 'iniciarAoVivo']);
  });
});
