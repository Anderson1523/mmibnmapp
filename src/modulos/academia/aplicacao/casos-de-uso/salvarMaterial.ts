/** SALVAR MATERIAL — adiciona um novo ou atualiza um existente. */
import { falha, sucesso, type Resultado } from '@/compartilhado/aplicacao/resultado';
import { materiaisDaSecao, validarMaterial } from '../../dominio/material';
import type { Material, TipoDeMaterial } from '../../dominio/tipos';
import type { PortasDaAcademia } from '../portas';

export interface EntradaDoMaterial {
  /** Material sendo editado; vazio = novo. */
  materialAtual: Material | null;
  secao: string;
  titulo: string;
  descricao: string;
  url: string;
  tipo: TipoDeMaterial;
  /** Lista atual, para calcular a posição de um material novo. */
  materiais: Material[];
}

export async function salvarMaterial(
  portas: Pick<PortasDaAcademia, 'materiais' | 'sessao'>,
  entrada: EntradaDoMaterial,
): Promise<Resultado<'adicionado' | 'atualizado'>> {
  const erro = validarMaterial(entrada.titulo, entrada.url, entrada.tipo);
  if (erro) return falha(erro);

  const titulo = entrada.titulo.trim();
  const descricao = entrada.descricao.trim();
  const url = entrada.url.trim();

  if (entrada.materialAtual) {
    await portas.materiais.atualizar(entrada.materialAtual.id, { titulo, descricao, url, tipo: entrada.tipo, updated_at: new Date().toISOString() });
    return sucesso('atualizado');
  }

  await portas.materiais.inserir({
    secao: entrada.secao,
    tipo: entrada.tipo,
    titulo,
    descricao,
    url,
    ordem: materiaisDaSecao(entrada.materiais, entrada.secao).length,
    created_by: portas.sessao.usuarioAtual()?.id ?? null,
  });
  return sucesso('adicionado');
}
