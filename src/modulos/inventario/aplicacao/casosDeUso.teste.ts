/** Testes dos casos de uso do inventário, com portas falsas. */
import { describe, expect, it } from 'vitest';
import { OPCAO_OUTROS } from '../dominio/categorias';
import type { CamposDoFormulario } from '../dominio/equipamento';
import type { Equipamento } from '../dominio/tipos';
import { criarPortasFalsas, USUARIO_DE_TESTE } from '../testes/portasFalsas';
import { criarCasosDeUsoDoInventario } from './casosDeUsoDoInventario';

const CAMPOS_BASE: CamposDoFormulario = {
  nome: 'Caixa de som',
  categoria: 'Áudio & Sonorização (P.A. e Monitoramento)',
  categoriaNova: '',
  tipo: 'Amplificação',
  tipoNovo: '',
  estado: 'Bom',
  estadoNovo: '',
  marca: 'JBL',
  modelo: 'EON',
  quantidade: '2',
  cor: 'Preto',
  serie: '',
  patrimonio: '',
  local: 'Palco',
  valor: '',
  data_aquisicao: '',
  garantia_ate: '',
  obs: '',
};

describe('salvarEquipamento', () => {
  it('cadastra um equipamento novo com o autor', async () => {
    const portas = criarPortasFalsas();
    const resultado = await criarCasosDeUsoDoInventario(portas).salvarEquipamento({ equipamentoAtual: null, campos: CAMPOS_BASE, foto: null });
    expect(resultado).toEqual({ ok: true, valor: 'criado' });
    expect(portas.equipamentos.criar).toHaveBeenCalledWith(expect.objectContaining({ nome: 'Caixa de som', quantidade: 2 }), USUARIO_DE_TESTE);
  });

  it('exige o nome', async () => {
    const portas = criarPortasFalsas();
    const resultado = await criarCasosDeUsoDoInventario(portas).salvarEquipamento({ equipamentoAtual: null, campos: { ...CAMPOS_BASE, nome: ' ' }, foto: null });
    expect(resultado).toEqual({ ok: false, mensagem: 'Dê um nome ao equipamento.' });
    expect(portas.equipamentos.criar).not.toHaveBeenCalled();
  });

  it('cria categoria/tipo novos via OUTROS e guarda nas listas', async () => {
    const portas = criarPortasFalsas();
    const campos: CamposDoFormulario = { ...CAMPOS_BASE, categoria: OPCAO_OUTROS, categoriaNova: 'Decoração', tipo: OPCAO_OUTROS, tipoNovo: 'Bandeira' };
    const resultado = await criarCasosDeUsoDoInventario(portas).salvarEquipamento({ equipamentoAtual: null, campos, foto: null });
    expect(resultado.ok).toBe(true);
    expect(portas.equipamentos.criar).toHaveBeenCalledWith(expect.objectContaining({ categoria: 'Decoração', tipo: 'Bandeira' }), USUARIO_DE_TESTE);
    expect(portas.listas.salvar).toHaveBeenCalledWith(expect.objectContaining({ novas_categorias: { 'Decoração': [] } }));
  });

  it('a foto nova vai para a pasta do inventário, com cópia no Drive', async () => {
    const portas = criarPortasFalsas();
    const foto = new File(['x'], 'eq.jpg', { type: 'image/jpeg' });
    await criarCasosDeUsoDoInventario(portas).salvarEquipamento({ equipamentoAtual: null, campos: CAMPOS_BASE, foto });
    expect(portas.fotos.enviarComCopiaNoDrive).toHaveBeenCalledWith('inventario', foto, 'Inventário', expect.stringMatching(/^equipamento_\d+\.jpg$/));
  });

  it('ao editar, chama atualizar (não cria)', async () => {
    const portas = criarPortasFalsas();
    const atual: Equipamento = { id: 'e9', nome: 'Antigo', categoria: 'Cabos & Acessórios Elétricos', estado: 'Bom' };
    await criarCasosDeUsoDoInventario(portas).salvarEquipamento({ equipamentoAtual: atual, campos: CAMPOS_BASE, foto: null });
    expect(portas.equipamentos.atualizar).toHaveBeenCalledWith('e9', expect.objectContaining({ nome: 'Caixa de som' }));
    expect(portas.equipamentos.criar).not.toHaveBeenCalled();
  });
});

describe('permissões e histórico', () => {
  it('o histórico só vem para quem cuida do inventário', async () => {
    const semPermissao = criarCasosDeUsoDoInventario(criarPortasFalsas({ podeCuidar: false, log: [{ id: 'l1', acao: 'criou', quando: '2026-11-20' }] }));
    expect(await semPermissao.buscarLog()).toEqual([]);
    const comPermissao = criarCasosDeUsoDoInventario(criarPortasFalsas({ podeCuidar: true, log: [{ id: 'l1', acao: 'criou', quando: '2026-11-20' }] }));
    expect((await comPermissao.buscarLog()).length).toBe(1);
  });
});
