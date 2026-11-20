/**
 * SALVAR EQUIPAMENTO — cadastra um novo ou atualiza um existente.
 * Regras:
 *  - valida e monta os dados (trata o "OUTROS" dos menus);
 *  - envia a foto nova, com cópia no Drive do ADM;
 *  - guarda categorias/tipos/estados novos que o ADM tenha criado.
 */
import { falha, sucesso, type Resultado } from '@/compartilhado/aplicacao/resultado';
import { listasComNovosItens } from '../../dominio/categorias';
import { nomeDaFotoDoEquipamento, prepararDadosDoEquipamento, type CamposDoFormulario } from '../../dominio/equipamento';
import type { Equipamento } from '../../dominio/tipos';
import type { PortasDoInventario } from '../portas';

const PASTA_DAS_FOTOS = 'inventario';
const PASTA_NO_DRIVE = 'Inventário';

export interface EntradaDoEquipamento {
  /** Equipamento que está sendo editado; vazio = novo. */
  equipamentoAtual: Equipamento | null;
  campos: CamposDoFormulario;
  foto: File | null;
}

export async function salvarEquipamento(
  portas: Pick<PortasDoInventario, 'equipamentos' | 'fotos' | 'listas' | 'sessao'>,
  entrada: EntradaDoEquipamento,
): Promise<Resultado<'criado' | 'atualizado'>> {
  const preparo = prepararDadosDoEquipamento(entrada.campos);
  if ('erro' in preparo) return falha(preparo.erro);
  const autor = portas.sessao.usuarioAtual();
  if (!autor) return falha('Entre no app novamente para salvar.');

  const dados = { ...preparo.dados };
  if (entrada.foto) {
    const enviada = await portas.fotos.enviarComCopiaNoDrive(PASTA_DAS_FOTOS, entrada.foto, PASTA_NO_DRIVE, nomeDaFotoDoEquipamento());
    dados.foto_url = enviada.url;
    if (enviada.drive) dados.foto_drive = enviada.drive;
  }

  let resultado: 'criado' | 'atualizado';
  if (entrada.equipamentoAtual) {
    await portas.equipamentos.atualizar(entrada.equipamentoAtual.id, dados);
    resultado = 'atualizado';
  } else {
    await portas.equipamentos.criar(dados, autor);
    resultado = 'criado';
  }

  // Guarda categoria/tipo/estado novos, se houver.
  const listasAtualizadas = listasComNovosItens(portas.listas.ler(), dados.categoria, dados.tipo, dados.estado);
  if (listasAtualizadas) await portas.listas.salvar(listasAtualizadas);

  return sucesso(resultado);
}
