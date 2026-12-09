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

describe('casos de uso da lista de Músicas', () => {
  it('lista as favoritas em ordem de título', () => {
    const outra = { id: 'm2', titulo: 'Aleluia' };
    const portas = criarPortasFalsas(MUSICA_EXEMPLO, [outra, { id: 'm3', titulo: 'Zelo' }]);
    const casos = criarCasosDeUsoDaMusica(portas);
    casos.alternarFavorita('m1');
    casos.alternarFavorita('m2');
    expect(casos.listarFavoritas().map((m) => m.id)).toEqual(['m2', 'm1']);
  });

  it('delega as ações de ADM da lista', async () => {
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDaMusica(portas);
    casos.adicionarMusica();
    casos.importarMusicas();
    expect(await casos.excluirVarias(['a', 'b'])).toBe(2);
    expect(portas.registro.acoes).toEqual(['adicionar', 'importar', 'excluir:a,b']);
  });
});
