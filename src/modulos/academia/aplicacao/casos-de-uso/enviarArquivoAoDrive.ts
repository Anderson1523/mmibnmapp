/**
 * ENVIAR ARQUIVO AO GOOGLE DRIVE (vídeo, PDF, áudio).
 * Devolve o endereço no Drive e o tipo descoberto pelo arquivo.
 */
import { PASTA_DA_ACADEMIA_NO_DRIVE, tipoDoArquivo, tituloAPartirDoArquivo } from '../../dominio/material';
import type { TipoDeMaterial } from '../../dominio/tipos';
import type { PortasDaAcademia } from '../portas';

export interface ArquivoEnviado {
  url: string;
  tipo: TipoDeMaterial;
  tituloSugerido: string;
}

/** O Drive está pronto para enviar? ('ok' | 'desligado' | 'desconectado') */
export function situacaoDoDrive(portas: Pick<PortasDaAcademia, 'drive'>): 'ok' | 'desligado' | 'desconectado' {
  if (!portas.drive.disponivel()) return 'desligado';
  if (!portas.drive.conectado()) return 'desconectado';
  return 'ok';
}

export function conectarAoDrive(portas: Pick<PortasDaAcademia, 'drive'>): Promise<boolean> {
  return portas.drive.conectar();
}

/** Tamanho máximo aceito pelo envio (1 GB). */
export const TAMANHO_MAXIMO = 1024 * 1024 * 1024;

export async function enviarArquivoAoDrive(
  portas: Pick<PortasDaAcademia, 'drive'>,
  arquivo: File,
  aoProgredir?: (fracao: number) => void,
): Promise<ArquivoEnviado> {
  const url = await portas.drive.enviar(arquivo, arquivo.name, aoProgredir);
  const tipo = tipoDoArquivo(arquivo);
  return {
    url,
    tipo: tipo === 'link' ? 'link' : tipo,
    tituloSugerido: tituloAPartirDoArquivo(arquivo.name),
  };
}

export { PASTA_DA_ACADEMIA_NO_DRIVE };
