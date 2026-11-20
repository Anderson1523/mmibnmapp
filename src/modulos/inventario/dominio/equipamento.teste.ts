import { describe, expect, it } from 'vitest';
import { listarCategorias, listarTiposDaCategoria, listasComNovosItens } from './categorias';
import { combinaComOsFiltros, prepararDadosDoEquipamento, type CamposDoFormulario } from './equipamento';
import type { Equipamento } from './tipos';

const VIOLAO: Equipamento = { id: '1', nome: 'Violão Yamaha', categoria: 'Instrumentos Musicais', tipo: 'Corda', marca: 'Yamaha', estado: 'Bom' };

describe('filtros', () => {
  it('a busca olha vários campos', () => {
    expect(combinaComOsFiltros(VIOLAO, { busca: 'yamaha', categoria: '', estado: '' })).toBe(true);
    expect(combinaComOsFiltros(VIOLAO, { busca: 'teclado', categoria: '', estado: '' })).toBe(false);
  });
  it('categoria e estado filtram junto', () => {
    expect(combinaComOsFiltros(VIOLAO, { busca: '', categoria: 'Instrumentos Musicais', estado: 'Ruim' })).toBe(false);
    expect(combinaComOsFiltros(VIOLAO, { busca: '', categoria: 'Instrumentos Musicais', estado: 'Bom' })).toBe(true);
  });
});

describe('categorias', () => {
  it('junta as padrão com as criadas pelo ADM', () => {
    const listas = { novas_categorias: { Diversos: [] } };
    expect(listarCategorias(listas)).toContain('Diversos');
    expect(listarCategorias(listas)).toContain('Instrumentos Musicais');
  });
  it('acrescenta um tipo novo só quando ainda não existe', () => {
    expect(listasComNovosItens({}, 'Instrumentos Musicais', 'Corda', 'Bom')).toBeNull();
    const novas = listasComNovosItens({}, 'Instrumentos Musicais', 'Ukulele', 'Bom');
    expect(novas?.novos_tipos?.['Instrumentos Musicais']).toContain('Ukulele');
  });
  it('guarda uma categoria e um estado totalmente novos', () => {
    const novas = listasComNovosItens({}, 'Decoração', null, 'Encostado');
    expect(novas?.novas_categorias?.['Decoração']).toEqual([]);
    expect(novas?.novos_estados).toContain('Encostado');
  });
  it('lista os tipos de uma categoria', () => {
    expect(listarTiposDaCategoria({}, 'Cabos & Acessórios Elétricos')).toContain('Energia');
  });
});

const CAMPOS_BASE: CamposDoFormulario = {
  nome: ' Microfone ',
  categoria: 'Áudio & Sonorização (P.A. e Monitoramento)',
  categoriaNova: '',
  tipo: 'Microfones',
  tipoNovo: '',
  estado: 'Bom',
  estadoNovo: '',
  marca: 'Shure',
  modelo: 'SM58',
  quantidade: '3',
  cor: 'Preto',
  serie: '',
  patrimonio: '',
  local: 'Palco',
  valor: '750.50',
  data_aquisicao: '',
  garantia_ate: '',
  obs: '',
};

describe('preparar dados', () => {
  it('converte os campos e apara o nome', () => {
    const resultado = prepararDadosDoEquipamento(CAMPOS_BASE);
    expect('dados' in resultado && resultado.dados).toMatchObject({ nome: 'Microfone', quantidade: 3, valor: 750.5, tipo: 'Microfones' });
  });
  it('exige nome e categoria', () => {
    expect(prepararDadosDoEquipamento({ ...CAMPOS_BASE, nome: '  ' })).toEqual({ erro: 'Dê um nome ao equipamento.' });
    expect(prepararDadosDoEquipamento({ ...CAMPOS_BASE, categoria: '' })).toEqual({ erro: 'Escolha a categoria.' });
  });
  it('quantidade e valor vazios viram nulo', () => {
    const resultado = prepararDadosDoEquipamento({ ...CAMPOS_BASE, quantidade: '', valor: '' });
    expect('dados' in resultado && resultado.dados.quantidade).toBeNull();
    expect('dados' in resultado && resultado.dados.valor).toBeNull();
  });
});
