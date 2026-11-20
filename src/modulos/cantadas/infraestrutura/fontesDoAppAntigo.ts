/**
 * Fontes de dados vindas do app antigo:
 *  - a lista MUSICAS_CANTADAS (o que já foi cantado);
 *  - o cadastro de músicas (para descobrir a coleção/tema);
 *  - abrir a música/hino ao tocar num item.
 */
import { abrirPorTitulo, classificarTitulo, listarMusicasDoApp, obterRegistrosCantados, ressincronizarCantadas } from '@/ponte/appAntigo';
import { semAcento, tituloLimpo } from '../dominio/texto';
import type { ConsultaDeTema, FonteDeCantadas, IntegracaoDeMusicas } from '../aplicacao/portas';
import type { RegistroCantado } from '../dominio/tipos';

export const fonteDeCantadas: FonteDeCantadas = {
  lerRegistros: () => obterRegistrosCantados() as RegistroCantado[],
};

export const consultaDeTema: ConsultaDeTema = {
  tema(tituloDaMusica) {
    const chave = semAcento(tituloLimpo(tituloDaMusica));
    for (const musica of listarMusicasDoApp()) {
      const tema = String(musica.tema || '').trim();
      if (tema && semAcento(tituloLimpo(musica.titulo)) === chave) return tema;
    }
    return '';
  },
};

export const integracaoDeMusicas: IntegracaoDeMusicas = {
  abrir: abrirPorTitulo,
  classificar: classificarTitulo,
  ressincronizar: ressincronizarCantadas,
};
