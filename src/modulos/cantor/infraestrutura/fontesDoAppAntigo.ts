/** Hinos, tom do culto e aberturas externas, vindos do app antigo. */
import { abrirEstatisticasDaMusica, abrirPartitura, tomDoCulto } from '@/ponte/appAntigo';
import type { ConfiguracaoDoHinario } from '../aplicacao/configuracaoDoHinario';
import type { AberturasExternas, FonteDeHinos, TomDoCulto } from '../aplicacao/portas';
import type { Hino } from '../dominio/tipos';

export function criarFonteDeHinos(config: ConfiguracaoDoHinario): FonteDeHinos {
  return { lerHinos: () => config.lerHinos() };
}

/** O "tom do culto" já recebe o id com prefixo (ex.: "cc:123"), então é comum. */
export const tomDoCultoDoApp: TomDoCulto = {
  passos: (idDoItem) => tomDoCulto(idDoItem),
};

export function criarAberturasExternas(config: ConfiguracaoDoHinario): AberturasExternas {
  return {
    partitura: abrirPartitura,
    estatisticas: (titulo: Hino['titulo']) => abrirEstatisticasDaMusica(titulo, config.nomeNasEstatisticas),
  };
}
