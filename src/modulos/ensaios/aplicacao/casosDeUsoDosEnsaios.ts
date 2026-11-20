/**
 * CASOS DE USO DOS ENSAIOS
 * A tela é a dona da lista (estado React). Cada ação recebe a lista atual,
 * aplica a mudança (funções puras do domínio), salva e devolve a lista nova.
 */
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import {
  adicionarEnsaio,
  adicionarMusica,
  alternarPresenca,
  criarEnsaio,
  ensaiosOrdenados,
  removerEnsaio,
  removerMusica,
  somarTempo,
} from '../dominio/ensaio';
import type { Ensaio } from '../dominio/tipos';
import type { PortasDosEnsaios } from './portas';

export function criarCasosDeUsoDosEnsaios(portas: PortasDosEnsaios) {
  /** Salva a lista e a devolve (para a tela atualizar o estado). */
  async function salvar(lista: Ensaio[]): Promise<Ensaio[]> {
    await portas.ensaios.salvar(lista);
    return lista;
  }

  return {
    podeGerenciar: () => portas.sessao.ehAdministrador(),
    listarMembros: (): UsuarioDoApp[] => portas.sessao.listarUsuarios(),
    carregar: (): Ensaio[] => ensaiosOrdenados(portas.ensaios.ler()),

    criar: (lista: Ensaio[], data: string, nome: string) => salvar(adicionarEnsaio(lista, criarEnsaio(data, nome))),
    excluir: (lista: Ensaio[], id: string) => salvar(removerEnsaio(lista, id)),
    alternarPresenca: (lista: Ensaio[], id: string, email: string) => salvar(alternarPresenca(lista, id, email)),
    adicionarMusica: (lista: Ensaio[], id: string, nome: string) => salvar(adicionarMusica(lista, id, nome)),
    removerMusica: (lista: Ensaio[], id: string, indice: number) => salvar(removerMusica(lista, id, indice)),
    registrarTempo: (lista: Ensaio[], id: string, indice: number, ms: number) => salvar(somarTempo(lista, id, indice, ms)),

    abrirFerramentas: () => portas.ferramentas.abrir(),
  };
}

export type CasosDeUsoDosEnsaios = ReturnType<typeof criarCasosDeUsoDosEnsaios>;
