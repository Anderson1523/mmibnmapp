/** Todos os casos de uso da Academia, prontos para a tela usar. */
import { carregarMateriais, podeEditarAcademia, vigiarMudancas } from './casos-de-uso/consultarAcademia';
import { conectarAoDrive, enviarArquivoAoDrive, situacaoDoDrive, type ArquivoEnviado } from './casos-de-uso/enviarArquivoAoDrive';
import { moverMaterial } from './casos-de-uso/moverMaterial';
import { removerMaterial } from './casos-de-uso/removerMaterial';
import { salvarMaterial, type EntradaDoMaterial } from './casos-de-uso/salvarMaterial';
import type { Material } from '../dominio/tipos';
import type { PortasDaAcademia } from './portas';

export function criarCasosDeUsoDaAcademia(portas: PortasDaAcademia) {
  return {
    podeEditarAcademia: () => podeEditarAcademia(portas),
    carregarMateriais: () => carregarMateriais(portas),
    vigiarMudancas: (aoMudar: () => void) => vigiarMudancas(portas, aoMudar),
    salvarMaterial: (entrada: EntradaDoMaterial) => salvarMaterial(portas, entrada),
    removerMaterial: (id: string) => removerMaterial(portas, id),
    moverMaterial: (entrada: { materiais: Material[]; id: string; direcao: -1 | 1 }) => moverMaterial(portas, entrada),
    situacaoDoDrive: () => situacaoDoDrive(portas),
    conectarAoDrive: () => conectarAoDrive(portas),
    enviarArquivoAoDrive: (arquivo: File, aoProgredir?: (fracao: number) => void): Promise<ArquivoEnviado> => enviarArquivoAoDrive(portas, arquivo, aoProgredir),
  };
}

export type CasosDeUsoDaAcademia = ReturnType<typeof criarCasosDeUsoDaAcademia>;
