/** Portas de mentira para os testes do Perfil (sem Supabase nem app antigo). */
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import type { Aparencia, PortasDoPerfil, RepositorioDePerfil, ServicosDoApp } from '../aplicacao/portas';
import type { DadosDoPerfil } from '../dominio/tipos';

export interface PortasFalsas extends PortasDoPerfil {
  registro: {
    dadosSalvos: DadosDoPerfil[];
    fotosEnviadas: File[];
    fotoRemovida: number;
    temaAlternado: number;
    fontes: number[];
    senhaAberta: number;
    appAtualizado: number;
    permissaoPedida: number;
  };
}

export function criarPortasFalsas(usuario: UsuarioDoApp | null = { id: 'u1', nome: 'Ana' }): PortasFalsas {
  const registro: PortasFalsas['registro'] = {
    dadosSalvos: [],
    fotosEnviadas: [],
    fotoRemovida: 0,
    temaAlternado: 0,
    fontes: [],
    senhaAberta: 0,
    appAtualizado: 0,
    permissaoPedida: 0,
  };
  let escuro = false;
  let fonte = 100;

  const perfil: RepositorioDePerfil = {
    async salvarDados(dados) {
      registro.dadosSalvos.push(dados);
    },
    async enviarFoto(arquivo) {
      registro.fotosEnviadas.push(arquivo);
      return 'https://exemplo/foto.jpg';
    },
    async removerFoto() {
      registro.fotoRemovida++;
    },
  };

  const aparencia: Aparencia = {
    temaEscuroAtivo: () => escuro,
    alternarTema: () => {
      escuro = !escuro;
      registro.temaAlternado++;
    },
    escalaDaFonte: () => fonte,
    definirEscalaDaFonte: (valor) => {
      fonte = valor;
      registro.fontes.push(valor);
    },
  };

  const app: ServicosDoApp = {
    permissaoDeNotificacao: () => 'default',
    pedirPermissaoDeNotificacao: () => {
      registro.permissaoPedida++;
    },
    abrirTrocaDeSenha: () => {
      registro.senhaAberta++;
    },
    versao: () => 'v147',
    atualizarApp: () => {
      registro.appAtualizado++;
    },
    avatarPadrao: () => 'data:silhueta',
  };

  return {
    perfil,
    aparencia,
    app,
    sessao: {
      usuarioAtual: () => usuario,
      podeCuidarDoSetor: () => false,
      ehAdministrador: () => !!usuario?.admin,
      listarUsuarios: () => (usuario ? [usuario] : []),
    },
    registro,
  };
}
