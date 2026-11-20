/**
 * REGRAS DE UM EQUIPAMENTO
 * Funções puras: filtrar a lista, validar e montar os dados para salvar.
 */
import { OPCAO_OUTROS } from './categorias';
import type { DadosDoEquipamento, Equipamento, FiltrosDoInventario } from './tipos';

export const FILTROS_VAZIOS: FiltrosDoInventario = { busca: '', categoria: '', estado: '' };

/** O equipamento combina com a busca e os filtros escolhidos? */
export function combinaComOsFiltros(equipamento: Equipamento, filtros: FiltrosDoInventario): boolean {
  if (filtros.categoria && equipamento.categoria !== filtros.categoria) return false;
  if (filtros.estado && equipamento.estado !== filtros.estado) return false;
  const busca = filtros.busca.trim().toLowerCase();
  if (!busca) return true;
  return [equipamento.nome, equipamento.marca, equipamento.modelo, equipamento.tipo, equipamento.cor, equipamento.patrimonio, equipamento.serie, equipamento.local, equipamento.obs]
    .map((campo) => String(campo || '').toLowerCase())
    .some((campo) => campo.includes(busca));
}

export function filtrarEquipamentos(equipamentos: Equipamento[], filtros: FiltrosDoInventario): Equipamento[] {
  return equipamentos.filter((equipamento) => combinaComOsFiltros(equipamento, filtros));
}

/** Categorias e estados que aparecem nos dados (para completar os menus de filtro). */
export function valoresUsados(equipamentos: Equipamento[], campo: 'categoria' | 'estado'): string[] {
  return Array.from(new Set(equipamentos.map((equipamento) => equipamento[campo]).filter(Boolean) as string[]));
}

/** O que a pessoa digitou em cada campo do formulário. */
export interface CamposDoFormulario {
  nome: string;
  /** Categoria escolhida no menu (pode ser OPCAO_OUTROS). */
  categoria: string;
  /** Texto digitado quando a categoria é "OUTROS". */
  categoriaNova: string;
  tipo: string;
  tipoNovo: string;
  estado: string;
  estadoNovo: string;
  marca: string;
  modelo: string;
  quantidade: string;
  cor: string;
  serie: string;
  patrimonio: string;
  local: string;
  valor: string;
  data_aquisicao: string;
  garantia_ate: string;
  obs: string;
}

/** Se o menu está em "OUTROS", usa o texto digitado; senão, o valor do menu. */
function resolverOutros(valorDoMenu: string, textoNovo: string): string {
  return valorDoMenu === OPCAO_OUTROS ? textoNovo.trim() : valorDoMenu.trim();
}

/**
 * Transforma o que foi digitado em dados prontos para salvar.
 * Devolve { erro } com a mensagem, ou { dados } quando está tudo certo.
 */
export function prepararDadosDoEquipamento(campos: CamposDoFormulario): { erro: string } | { dados: DadosDoEquipamento } {
  const nome = campos.nome.trim();
  if (!nome) return { erro: 'Dê um nome ao equipamento.' };

  const categoria = resolverOutros(campos.categoria, campos.categoriaNova);
  if (campos.categoria === OPCAO_OUTROS && !categoria) return { erro: 'Escolha uma categoria ou escreva a nova em "OUTROS".' };
  if (!categoria) return { erro: 'Escolha a categoria.' };

  const tipo = resolverOutros(campos.tipo, campos.tipoNovo);
  if (campos.tipo === OPCAO_OUTROS && !tipo) return { erro: 'Escolha o tipo ou escreva o novo em "OUTROS".' };

  const estadoResolvido = resolverOutros(campos.estado, campos.estadoNovo);
  if (campos.estado === OPCAO_OUTROS && !estadoResolvido) return { erro: 'Escolha o estado ou escreva o novo em "OUTROS".' };
  const estado = estadoResolvido || 'Bom';

  const quantidadeTexto = campos.quantidade.trim();
  const quantidade = Number.parseInt(quantidadeTexto, 10);
  const valor = Number.parseFloat(campos.valor);

  return {
    dados: {
      nome,
      categoria,
      tipo: tipo || null,
      estado,
      marca: campos.marca.trim(),
      modelo: campos.modelo.trim(),
      quantidade: quantidadeTexto === '' || Number.isNaN(quantidade) ? null : quantidade,
      cor: campos.cor.trim(),
      serie: campos.serie.trim(),
      patrimonio: campos.patrimonio.trim(),
      local: campos.local.trim(),
      valor: Number.isNaN(valor) ? null : valor,
      data_aquisicao: campos.data_aquisicao || null,
      garantia_ate: campos.garantia_ate || null,
      obs: campos.obs.trim(),
    },
  };
}

/** Nome do arquivo da foto do equipamento. */
export function nomeDaFotoDoEquipamento(agora: Date = new Date()): string {
  return `equipamento_${agora.getTime()}.jpg`;
}
