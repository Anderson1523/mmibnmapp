/**
 * Os filtros da lista de Músicas ficam guardados enquanto o app está aberto:
 * quem abre uma música e volta encontra a lista como deixou (o app antigo
 * fazia o mesmo com variáveis globais). Fica fora do React porque a tela é
 * desmontada a cada troca de página.
 */
import { FILTROS_INICIAIS, type FiltrosDaLista } from '../dominio/lista';

let guardados: FiltrosDaLista = { ...FILTROS_INICIAIS };

export function lerFiltrosGuardados(): FiltrosDaLista {
  return { ...guardados };
}

export function guardarFiltros(filtros: FiltrosDaLista): void {
  guardados = { ...filtros };
}
