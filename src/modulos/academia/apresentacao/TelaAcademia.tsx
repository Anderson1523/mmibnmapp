/**
 * TELA DA ACADEMIA DE MÚSICA
 * Visão geral (seções) → seção (materiais). A navegação entre as duas é
 * estado interno; o ADM gerencia os materiais pelas janelas.
 */
import { useState } from 'react';
import { confirmar } from '@/compartilhado/apresentacao/navegador';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import '@/compartilhado/apresentacao/estilos/tema.css';
import type { CasosDeUsoDaAcademia } from '../aplicacao/casosDeUsoDaAcademia';
import { acharSecao } from '../dominio/secoes';
import type { Material } from '../dominio/tipos';
import { VisaoDaSecao } from './componentes/VisaoDaSecao';
import { VisaoGeral } from './componentes/VisaoGeral';
import { ProvedorDaAcademia, usarAcademia } from './contexto';
import { usarMateriais } from './ganchos/usarMateriais';
import { JanelaDeMaterial } from './janelas/JanelaDeMaterial';
import './academia.css';

/** Guarda a seção aberta fora do componente, para o menu não zerar a navegação. */
const lembranca: { secaoId: string | null } = { secaoId: null };

function ConteudoDaTela() {
  const casos = usarAcademia();
  const ehAdmin = casos.podeEditarAcademia();
  const { materiais, recarregar } = usarMateriais();

  const [secaoId, setSecaoId] = useState<string | null>(lembranca.secaoId);
  const [materialEmEdicao, setMaterialEmEdicao] = useState<Material | null | undefined>(undefined);

  function abrirSecao(id: string) {
    lembranca.secaoId = id;
    setSecaoId(id);
  }
  function voltarAoInicio() {
    lembranca.secaoId = null;
    setSecaoId(null);
  }

  async function remover(material: Material) {
    if (!confirmar(`Remover "${material.titulo}" da academia?`)) return;
    try {
      await casos.removerMaterial(material.id);
      mostrarAviso('Material removido.');
      recarregar();
    } catch (erro) {
      mostrarAviso(`Erro: ${(erro as Error).message}`);
    }
  }

  const secao = secaoId ? acharSecao(secaoId) : undefined;

  return (
    <div className="page">
      {secao ? (
        <VisaoDaSecao
          secao={secao}
          materiais={materiais}
          ehAdmin={ehAdmin}
          aoVoltar={voltarAoInicio}
          aoNovo={() => setMaterialEmEdicao(null)}
          aoEditar={(material) => setMaterialEmEdicao(material)}
          aoRemover={remover}
          recarregar={recarregar}
        />
      ) : (
        <VisaoGeral materiais={materiais} ehAdmin={ehAdmin} aoAbrirSecao={abrirSecao} />
      )}

      {/* materialEmEdicao: undefined = fechado, null = novo, Material = editando */}
      {secao && materialEmEdicao !== undefined && (
        <JanelaDeMaterial
          materialAtual={materialEmEdicao}
          secao={secao}
          materiais={materiais}
          aoFechar={() => setMaterialEmEdicao(undefined)}
          aoSalvar={recarregar}
        />
      )}
    </div>
  );
}

export function TelaAcademia({ casosDeUso }: { casosDeUso: CasosDeUsoDaAcademia }) {
  return (
    <ProvedorDaAcademia casosDeUso={casosDeUso}>
      <ConteudoDaTela />
    </ProvedorDaAcademia>
  );
}
