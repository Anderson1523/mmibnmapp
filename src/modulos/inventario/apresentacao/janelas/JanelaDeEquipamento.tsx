/**
 * JANELA DE EQUIPAMENTO — cadastrar um novo ou editar um existente.
 * Os menus de categoria, tipo e estado têm a opção "OUTROS" para criar
 * um item novo na hora. As regras ficam no caso de uso salvarEquipamento.
 */
import { useMemo, useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { listarCategorias, listarEstados, listarTiposDaCategoria, OPCAO_OUTROS } from '../../dominio/categorias';
import type { CamposDoFormulario } from '../../dominio/equipamento';
import type { Equipamento } from '../../dominio/tipos';
import { usarInventario } from '../contexto';

interface PropriedadesDaJanelaDeEquipamento {
  equipamento: Equipamento | null;
  aoFechar: () => void;
  aoSalvar: () => void;
}

export function JanelaDeEquipamento({ equipamento, aoFechar, aoSalvar }: PropriedadesDaJanelaDeEquipamento) {
  const casos = usarInventario();
  const listas = useMemo(() => casos.lerListas(), [casos]);
  const categorias = listarCategorias(listas);
  const estados = listarEstados(listas);

  const [nome, setNome] = useState(equipamento?.nome ?? '');
  const [categoria, setCategoria] = useState(equipamento?.categoria ?? categorias[0] ?? '');
  const [categoriaNova, setCategoriaNova] = useState('');
  const [tipo, setTipo] = useState(equipamento?.tipo ?? '');
  const [tipoNovo, setTipoNovo] = useState('');
  const [estado, setEstado] = useState(equipamento?.estado ?? 'Bom');
  const [estadoNovo, setEstadoNovo] = useState('');
  const [marca, setMarca] = useState(equipamento?.marca ?? '');
  const [modelo, setModelo] = useState(equipamento?.modelo ?? '');
  const [quantidade, setQuantidade] = useState(equipamento?.quantidade != null ? String(equipamento.quantidade) : '');
  const [cor, setCor] = useState(equipamento?.cor ?? '');
  const [serie, setSerie] = useState(equipamento?.serie ?? '');
  const [patrimonio, setPatrimonio] = useState(equipamento?.patrimonio ?? '');
  const [local, setLocal] = useState(equipamento?.local ?? '');
  const [valor, setValor] = useState(equipamento?.valor != null ? Number(equipamento.valor).toFixed(2) : '');
  const [aquisicao, setAquisicao] = useState(equipamento?.data_aquisicao ?? '');
  const [garantia, setGarantia] = useState(equipamento?.garantia_ate ?? '');
  const [obs, setObs] = useState(equipamento?.obs ?? '');
  const [foto, setFoto] = useState<File | null>(null);
  const [salvando, setSalvando] = useState(false);

  const tiposDaCategoria = categoria && categoria !== OPCAO_OUTROS ? listarTiposDaCategoria(listas, categoria) : [];

  function mudarCategoria(nova: string) {
    setCategoria(nova);
    setTipo(''); // os tipos dependem da categoria
    setTipoNovo('');
  }

  async function salvar() {
    setSalvando(true);
    const campos: CamposDoFormulario = {
      nome, categoria, categoriaNova, tipo, tipoNovo, estado, estadoNovo,
      marca, modelo, quantidade, cor, serie, patrimonio, local, valor,
      data_aquisicao: aquisicao, garantia_ate: garantia, obs,
    };
    try {
      const resultado = await casos.salvarEquipamento({ equipamentoAtual: equipamento, campos, foto });
      if (!resultado.ok) {
        mostrarAviso(resultado.mensagem);
        setSalvando(false);
        return;
      }
      mostrarAviso(resultado.valor === 'atualizado' ? 'Equipamento atualizado ✓' : 'Equipamento cadastrado ✓');
      aoSalvar();
      aoFechar();
    } catch (erro) {
      mostrarAviso(`Erro: ${(erro as Error).message}`);
      setSalvando(false);
    }
  }

  function montarOpcoes(opcoes: string[], valorAtual: string): string[] {
    if (valorAtual && valorAtual !== OPCAO_OUTROS && !opcoes.includes(valorAtual)) return [valorAtual, ...opcoes];
    return opcoes;
  }

  return (
    <Janela
      titulo={equipamento ? 'Editar equipamento' : 'Novo equipamento'}
      aoFechar={aoFechar}
      travada
      botoes={
        <>
          <Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao>
          <Botao variante="principal" onClick={salvar} disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar'}</Botao>
        </>
      }
    >
      <div className="inv-form">
        <label className="ui-campo">
          <span className="ui-campo__rotulo">Nome *</span>
          <input className="ui-entrada" placeholder="Ex.: Teclado Yamaha PSR-SX600" value={nome} onChange={(e) => setNome(e.target.value)} />
        </label>

        <label className="ui-campo">
          <span className="ui-campo__rotulo">Categoria</span>
          <select className="ui-entrada" value={categoria} onChange={(e) => mudarCategoria(e.target.value)}>
            {montarOpcoes(categorias, categoria).map((opcao) => (
              <option key={opcao} value={opcao}>{opcao}</option>
            ))}
            <option value={OPCAO_OUTROS}>OUTROS — criar nova…</option>
          </select>
        </label>
        {categoria === OPCAO_OUTROS && (
          <input className="ui-entrada inv-entrada-nova" placeholder="Nova categoria…" value={categoriaNova} onChange={(e) => setCategoriaNova(e.target.value)} />
        )}

        <div className="inv-form__dupla">
          <label className="ui-campo">
            <span className="ui-campo__rotulo">Marca</span>
            <input className="ui-entrada" value={marca} onChange={(e) => setMarca(e.target.value)} />
          </label>
          <label className="ui-campo">
            <span className="ui-campo__rotulo">Modelo</span>
            <input className="ui-entrada" value={modelo} onChange={(e) => setModelo(e.target.value)} />
          </label>
        </div>

        <label className="ui-campo">
          <span className="ui-campo__rotulo">Tipo</span>
          <select className="ui-entrada" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">{tiposDaCategoria.length ? '(sem tipo)' : '— escolha a categoria —'}</option>
            {montarOpcoes(tiposDaCategoria, tipo).map((opcao) => (
              <option key={opcao} value={opcao}>{opcao}</option>
            ))}
            <option value={OPCAO_OUTROS}>OUTROS — criar novo…</option>
          </select>
        </label>
        {tipo === OPCAO_OUTROS && (
          <input className="ui-entrada inv-entrada-nova" placeholder="Novo tipo…" value={tipoNovo} onChange={(e) => setTipoNovo(e.target.value)} />
        )}

        <div className="inv-form__dupla">
          <label className="ui-campo">
            <span className="ui-campo__rotulo">Quantidade</span>
            <input className="ui-entrada" type="number" inputMode="numeric" min="0" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} />
          </label>
          <label className="ui-campo">
            <span className="ui-campo__rotulo">Cor</span>
            <input className="ui-entrada" value={cor} onChange={(e) => setCor(e.target.value)} />
          </label>
        </div>

        <label className="ui-campo">
          <span className="ui-campo__rotulo">Estado de conservação</span>
          <select className="ui-entrada" value={estado} onChange={(e) => setEstado(e.target.value)}>
            {montarOpcoes(estados, estado).map((opcao) => (
              <option key={opcao} value={opcao}>{opcao}</option>
            ))}
            <option value={OPCAO_OUTROS}>OUTROS — criar novo…</option>
          </select>
        </label>
        {estado === OPCAO_OUTROS && (
          <input className="ui-entrada inv-entrada-nova" placeholder="Novo estado…" value={estadoNovo} onChange={(e) => setEstadoNovo(e.target.value)} />
        )}

        <div className="inv-form__dupla">
          <label className="ui-campo">
            <span className="ui-campo__rotulo">Nº de série</span>
            <input className="ui-entrada" value={serie} onChange={(e) => setSerie(e.target.value)} />
          </label>
          <label className="ui-campo">
            <span className="ui-campo__rotulo">Patrimônio</span>
            <input className="ui-entrada" value={patrimonio} onChange={(e) => setPatrimonio(e.target.value)} />
          </label>
        </div>

        <label className="ui-campo">
          <span className="ui-campo__rotulo">Local</span>
          <input className="ui-entrada" placeholder="Ex.: Palco, Almoxarifado, Sala do ministério" value={local} onChange={(e) => setLocal(e.target.value)} />
        </label>

        <div className="inv-form__dupla">
          <label className="ui-campo">
            <span className="ui-campo__rotulo">Valor (R$)</span>
            <input className="ui-entrada" type="number" inputMode="decimal" step="0.01" min="0" value={valor} onChange={(e) => setValor(e.target.value)} />
          </label>
          <label className="ui-campo">
            <span className="ui-campo__rotulo">Aquisição</span>
            <input className="ui-entrada" type="date" value={aquisicao} onChange={(e) => setAquisicao(e.target.value)} />
          </label>
        </div>

        <label className="ui-campo">
          <span className="ui-campo__rotulo">Garantia até</span>
          <input className="ui-entrada" type="date" value={garantia} onChange={(e) => setGarantia(e.target.value)} />
        </label>

        <label className="ui-campo">
          <span className="ui-campo__rotulo">Observações</span>
          <textarea className="ui-entrada" rows={3} placeholder="Acessórios, defeitos, histórico..." value={obs} onChange={(e) => setObs(e.target.value)} />
        </label>

        <label className="ui-campo">
          <span className="ui-campo__rotulo">Foto do equipamento</span>
          <input className="ui-arquivo" type="file" accept="image/*" onChange={(e) => setFoto(e.target.files?.[0] ?? null)} />
        </label>
      </div>
    </Janela>
  );
}
