/** Casos de uso do leitor do Cantor Cristão. */
import { ordenarHinos } from '../dominio/ordenacao';
import type { EdicoesDoCantor } from '../dominio/edicoes';
import type { PreferenciasDoCantor } from '../dominio/preferencias';
import type { Hino } from '../dominio/tipos';
import type { PortasDoCantor } from './portas';

export function criarCasosDeUsoDoCantor(portas: PortasDoCantor) {
  return {
    ehAdmin: () => portas.sessao.ehAdministrador(),
    lerHinos: (): Hino[] => ordenarHinos(portas.hinos.lerHinos()),
    tomDoCulto: (numeroDoHino: number): number => portas.tomDoCulto.passos(`cc:${numeroDoHino}`),

    lerPreferencias: (): PreferenciasDoCantor => portas.preferencias.ler(),
    salvarPreferencias: (preferencias: PreferenciasDoCantor): void => portas.preferencias.salvar(preferencias),

    carregarFavoritos: (): Promise<number[]> => portas.favoritos.ler(),
    definirFavorito: (numeroDoHino: number, marcado: boolean): Promise<void> => portas.favoritos.definir(numeroDoHino, marcado),

    carregarEdicoes: (): Promise<EdicoesDoCantor> => portas.edicoes.ler(),
    carregarLinks: (): Promise<Record<number, string>> => portas.links.ler(),

    abrirPartitura: (numeroDoHino: number, titulo: string) => portas.externas.partitura(`partituras/n${numeroDoHino}.png`, titulo),
    abrirEstatisticas: (titulo: string) => portas.externas.estatisticas(titulo),

    vigiar: (aoMudar: () => void) => portas.vigia(aoMudar),
  };
}

export type CasosDeUsoDoCantor = ReturnType<typeof criarCasosDeUsoDoCantor>;
