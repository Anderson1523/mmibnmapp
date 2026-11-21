/** Hinos, tom do culto e aberturas externas, vindos do app antigo. */
import { abrirEstatisticasDaMusica, abrirPartitura, obterHinos, tomDoCulto } from '@/ponte/appAntigo';
import type { AberturasExternas, FonteDeHinos, TomDoCulto } from '../aplicacao/portas';
import type { Hino } from '../dominio/tipos';

export const fonteDeHinos: FonteDeHinos = {
  lerHinos: () => obterHinos() as Hino[],
};

export const tomDoCultoDoApp: TomDoCulto = {
  passos: (idDoItem) => tomDoCulto(idDoItem),
};

export const aberturasExternas: AberturasExternas = {
  partitura: abrirPartitura,
  estatisticas: (titulo) => abrirEstatisticasDaMusica(titulo, 'Cantor Cristão'),
};
