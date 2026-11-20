/**
 * TELA DO INVENTÁRIO
 * ----------------------------------------------------------------
 * - Todos os membros veem os equipamentos e as fotos.
 * - Quem cuida do inventário: cadastra, edita, apaga e vê o histórico.
 *
 * Esta tela só ORGANIZA as partes e repassa os cliques para os casos de uso.
 */
import { useCallback, useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { confirmar } from '@/compartilhado/apresentacao/navegador';
import '@/compartilhado/apresentacao/estilos/tema.css';
import type { CasosDeUsoDoInventario } from '../aplicacao/casosDeUsoDoInventario';
import { listarCategorias, listarEstados } from '../dominio/categorias';
import { FILTROS_VAZIOS, filtrarEquipamentos, valoresUsados } from '../dominio/equipamento';
import type { Equipamento, FiltrosDoInventario } from '../dominio/tipos';
import { BarraDeFiltros } from './componentes/BarraDeFiltros';
import { ListaDeEquipamentos } from './componentes/ListaDeEquipamentos';
import { ProvedorDoInventario, usarInventario } from './contexto';
import { usarDadosDoInventario } from './ganchos/usarDadosDoInventario';
import { JanelaDeDetalhe } from './janelas/JanelaDeDetalhe';
import { JanelaDeEquipamento } from './janelas/JanelaDeEquipamento';
import { JanelaDoHistorico } from './janelas/JanelaDoHistorico';
import type { JanelaAberta } from './tipos';
import './inventario.css';

const NENHUMA_JANELA: JanelaAberta = { tipo: 'nenhuma' };

/** Guardado fora do componente para os filtros não zerarem a cada go('inventario'). */
const lembranca: { filtros: FiltrosDoInventario } = { filtros: { ...FILTROS_VAZIOS } };

/** Junta as categorias/estados conhecidos com os que aparecem nos dados. */
function opcoesDeFiltro(conhecidas: string[], usadas: string[]): string[] {
  return conhecidas.concat(usadas.filter((valor) => !conhecidas.includes(valor)));
}

function ConteudoDaTela() {
  const casos = usarInventario();
  const podeCuidar = casos.podeCuidarDoInventario();
  const { equipamentos, log, recarregar } = usarDadosDoInventario(podeCuidar);

  const [filtros, setFiltros] = useState<FiltrosDoInventario>(lembranca.filtros);
  const [janela, setJanela] = useState<JanelaAberta>(NENHUMA_JANELA);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const fecharJanela = useCallback(() => setJanela(NENHUMA_JANELA), []);

  function mudarFiltro(campo: keyof FiltrosDoInventario, valor: string) {
    const novos = { ...filtros, [campo]: valor };
    lembranca.filtros = novos;
    setFiltros(novos);
  }

  function limparFiltros() {
    lembranca.filtros = { ...FILTROS_VAZIOS };
    setFiltros(lembranca.filtros);
  }

  const listas = casos.lerListas();
  const visiveis = filtrarEquipamentos(equipamentos, filtros);
  const categorias = opcoesDeFiltro(listarCategorias(listas), valoresUsados(equipamentos, 'categoria'));
  const estados = opcoesDeFiltro(listarEstados(listas), valoresUsados(equipamentos, 'estado'));

  async function apagarEquipamento(equipamento: Equipamento) {
    if (!confirmar(`Apagar "${equipamento.nome}" do inventário? (fica registrado no histórico)`)) return;
    try {
      await casos.apagarEquipamento(equipamento.id);
      mostrarAviso('Item apagado ✓');
      fecharJanela();
      recarregar();
    } catch (erro) {
      mostrarAviso(`Erro: ${(erro as Error).message}`);
    }
  }

  return (
    <div className="page inv-tela">
      <header className="inv-cabecalho">
        <h1 className="inv-cabecalho__titulo">Inventário</h1>
        <span className="inv-cabecalho__contagem">{equipamentos.length} {equipamentos.length === 1 ? 'item' : 'itens'}</span>
      </header>

      <BarraDeFiltros
        filtros={filtros}
        categorias={categorias}
        estados={estados}
        podeCuidar={podeCuidar}
        aoMudarFiltro={mudarFiltro}
        aoLimpar={limparFiltros}
        aoNovoEquipamento={() => setJanela({ tipo: 'formulario', equipamento: null })}
        aoAbrirHistorico={() => setHistoricoAberto(true)}
      />

      <ListaDeEquipamentos
        equipamentos={visiveis}
        temAlgumCadastrado={equipamentos.length > 0}
        podeCuidar={podeCuidar}
        aoAbrirDetalhe={(equipamento) => setJanela({ tipo: 'detalhe', equipamento })}
      />

      {janela.tipo === 'detalhe' && (
        <JanelaDeDetalhe
          equipamento={janela.equipamento}
          podeCuidar={podeCuidar}
          aoFechar={fecharJanela}
          aoEditar={() => setJanela({ tipo: 'formulario', equipamento: janela.equipamento })}
          aoApagar={() => apagarEquipamento(janela.equipamento)}
        />
      )}
      {janela.tipo === 'formulario' && (
        <JanelaDeEquipamento equipamento={janela.equipamento} aoFechar={fecharJanela} aoSalvar={recarregar} />
      )}
      {historicoAberto && <JanelaDoHistorico log={log} aoFechar={() => setHistoricoAberto(false)} />}
    </div>
  );
}

/** A tela completa. Recebe os casos de uso já montados (app real ou teste). */
export function TelaInventario({ casosDeUso }: { casosDeUso: CasosDeUsoDoInventario }) {
  return (
    <ProvedorDoInventario casosDeUso={casosDeUso}>
      <ConteudoDaTela />
    </ProvedorDoInventario>
  );
}
