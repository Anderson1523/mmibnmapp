/**
 * A fonte real do HCC e as ações externas, ligadas ao app antigo pela ponte.
 * É o único lugar do módulo que fala (indiretamente) com o legado.
 */
import { abrirEstatisticasDaMusica, abrirPaginaDaColetanea, carregarListaHcc } from '@/ponte/appAntigo';
import type { AcoesExternasDoHcc, FonteDeHinosDoHcc } from '../aplicacao/portas';
import type { HinoHcc } from '../dominio/tipos';

export const fonteDoAppAntigo: FonteDeHinosDoHcc = {
  carregar: () => carregarListaHcc() as Promise<HinoHcc[]>,
};

export const acoesDoAppAntigo: AcoesExternasDoHcc = {
  abrirPartitura: (numero) => abrirPaginaDaColetanea(numero, 'hcc'),
  abrirEstatisticas: (titulo) => abrirEstatisticasDaMusica(titulo, 'HCC'),
};
