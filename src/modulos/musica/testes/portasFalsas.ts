/** Portas de mentira para os testes do leitor de Música. */
import type {
  AcoesDaMusica,
  CadastroDeMusicas,
  CultoAoVivo,
  Favoritos,
  Partituras,
  PortasDaMusica,
  RepositorioDeMusicas,
} from '../aplicacao/portas';
import type { MusicaDoCadastro } from '../dominio/tipos';

export const MUSICA_EXEMPLO: MusicaDoCadastro = {
  id: 'm1',
  titulo: 'Grande é o Senhor',
  artista: 'Adhemar de Campos',
  cifra: 'C G\nGrande é o Senhor',
  letra: 'Grande é o Senhor',
  audios: [{ nome: 'Guia', url: 'https://exemplo/a.mp3' }],
};

export interface PortasFalsas extends PortasDaMusica {
  registro: {
    acoes: string[];
    favoritos: Set<string>;
  };
}

export function criarPortasFalsas(
  musica: MusicaDoCadastro | null = MUSICA_EXEMPLO,
  outras: MusicaDoCadastro[] = [],
): PortasFalsas {
  const registro = { acoes: [] as string[], favoritos: new Set<string>() };

  const musicas: RepositorioDeMusicas = {
    obter: (id) => (musica && musica.id === id ? musica : null),
    listar: () => [...(musica ? [musica] : []), ...outras],
  };
  const favoritos: Favoritos = {
    eh: (id) => registro.favoritos.has(id),
    alternar: (id) => {
      if (registro.favoritos.has(id)) registro.favoritos.delete(id);
      else registro.favoritos.add(id);
      return registro.favoritos.has(id);
    },
    listar: () => [...registro.favoritos],
  };
  const cadastro: CadastroDeMusicas = {
    adicionar: () => registro.acoes.push('adicionar'),
    verTitulosParecidos: () => registro.acoes.push('titulosParecidos'),
    importar: () => registro.acoes.push('importar'),
    buscarCifras: () => registro.acoes.push('buscarCifras'),
    excluirVarias: async (ids) => {
      registro.acoes.push(`excluir:${ids.join(',')}`);
      return ids.length;
    },
    avisar: (m) => registro.acoes.push(`aviso:${m}`),
  };
  const partituras: Partituras = {
    de: () => '',
    abrir: () => registro.acoes.push('abrirPartitura'),
  };
  const acoes: AcoesDaMusica = {
    editarCifra: () => registro.acoes.push('editarCifra'),
    excluirCifra: () => registro.acoes.push('excluirCifra'),
    enviarParaSetlist: () => registro.acoes.push('enviarParaSetlist'),
    projetar: () => registro.acoes.push('projetar'),
    compartilharWhatsapp: () => registro.acoes.push('whatsapp'),
    abrirEstatisticas: () => registro.acoes.push('estatisticas'),
  };
  const aoVivo: CultoAoVivo = {
    estado: () => ({ ativo: false }),
    iniciar: () => registro.acoes.push('iniciarAoVivo'),
    trocar: () => registro.acoes.push('trocarAoVivo'),
    encerrar: () => registro.acoes.push('encerrarAoVivo'),
  };

  return {
    musicas,
    favoritos,
    partituras,
    acoes,
    aoVivo,
    cadastro,
    hinosFavoritos: { listar: async () => [] },
    sessao: {
      usuarioAtual: () => ({ id: 'u1', nome: 'Ana' }),
      podeCuidarDoSetor: () => false,
      ehAdministrador: () => false,
      listarUsuarios: () => [],
    },
    registro,
  };
}
