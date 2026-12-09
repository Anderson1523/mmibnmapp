/**
 * LIGA UM HINÁRIO AOS PONTOS DE ENCONTRO DA PONTE
 * - leitor: outros módulos (ex.: Setlist) abrem um hino deste hinário;
 * - favoritos: a tela "Favoritos" lista/desmarca os hinos com ★.
 * Usado pelo Cantor e pela Harpa (mesmo leitor, configurações diferentes).
 */
import { irParaPagina } from '@/ponte/appAntigo';
import { registrarFavoritosDeHinario } from '@/ponte/favoritosDeHinos';
import { registrarLeitorDeHino } from '@/ponte/leitorDeHinos';
import type { CasosDeUsoDoCantor } from './aplicacao/casosDeUsoDoCantor';
import type { ConfiguracaoDoHinario } from './aplicacao/configuracaoDoHinario';
import { aberturaDoHinario } from './apresentacao/aberturaDoHinario';

export function registrarHinarioNaPonte(config: ConfiguracaoDoHinario, casosDeUso: CasosDeUsoDoCantor): void {
  function abrir(numero: number): void {
    aberturaDoHinario(config.rota).pedirAbrir(numero);
    irParaPagina(config.rota);
  }

  registrarLeitorDeHino(config.prefixoDoCulto, abrir);

  registrarFavoritosDeHinario({
    // tituloDaLista sem o emoji do começo (ex.: '📖 Cantor Cristão' → 'Cantor Cristão').
    nome: config.tituloDaLista.replace(/^\S+\s+/, ''),
    async listar() {
      const numeros = new Set(await casosDeUso.carregarFavoritos());
      return config
        .lerHinos()
        .filter((hino) => numeros.has(hino.n))
        .map((hino) => ({ numero: hino.n, titulo: hino.titulo, detalhe: hino.ritmo }));
    },
    desmarcar: (numero) => casosDeUso.definirFavorito(numero, false),
    abrir,
  });
}
