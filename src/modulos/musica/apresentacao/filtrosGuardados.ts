/**
 * Os filtros da lista de Músicas ficam guardados enquanto o app está aberto:
 * quem abre uma música e volta encontra a lista como deixou (o app antigo
 * fazia o mesmo com variáveis globais). Fica fora do React porque a tela é
 * desmontada a cada troca de página.
 */
import { FILTROS_INICIAIS, TAMANHO_DA_PAGINA, type FiltrosDaLista } from '../dominio/lista';

let guardados: FiltrosDaLista = { ...FILTROS_INICIAIS };
let limiteGuardado = TAMANHO_DA_PAGINA;

export function lerFiltrosGuardados(): FiltrosDaLista {
  return { ...guardados };
}

/** Mudar um filtro volta a mostrar só a primeira página. */
export function guardarFiltros(filtros: FiltrosDaLista): void {
  guardados = { ...filtros };
  limiteGuardado = TAMANHO_DA_PAGINA;
}

/** Quantas músicas estavam aparecendo ("Ver mais"). */
export function lerLimiteGuardado(): number {
  return limiteGuardado;
}

export function guardarLimite(limite: number): void {
  limiteGuardado = limite;
}
