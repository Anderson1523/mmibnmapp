/**
 * TELA DE ENSAIOS
 * Lista de ensaios → detalhe (presença + músicas com cronômetro).
 * A tela é a dona da lista; cada ação chama um caso de uso e guarda o resultado.
 */
import { useMemo, useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import '@/compartilhado/apresentacao/estilos/tema.css';
import type { CasosDeUsoDosEnsaios } from '../aplicacao/casosDeUsoDosEnsaios';
import { acharEnsaio } from '../dominio/ensaio';
import type { Ensaio } from '../dominio/tipos';
import { DetalheDoEnsaio } from './componentes/DetalheDoEnsaio';
import { ListaDeEnsaios } from './componentes/ListaDeEnsaios';
import { ProvedorDosEnsaios, usarEnsaios } from './contexto';
import { JanelaDeNovoEnsaio } from './janelas/JanelaDeNovoEnsaio';
import './ensaios.css';

/** Guarda o ensaio aberto fora do componente, para o menu não zerar a navegação. */
const lembranca: { selecionado: string | null } = { selecionado: null };

function ConteudoDaTela() {
  const casos = usarEnsaios();
  const podeGerenciar = casos.podeGerenciar();
  const membros = useMemo(
    () => [...casos.listarMembros()].sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt')),
    [casos],
  );

  const [lista, setLista] = useState<Ensaio[]>(() => casos.carregar());
  const [selecionado, setSelecionado] = useState<string | null>(lembranca.selecionado);
  const [janelaNova, setJanelaNova] = useState(false);

  function abrir(id: string) {
    lembranca.selecionado = id;
    setSelecionado(id);
  }
  function voltar() {
    lembranca.selecionado = null;
    setSelecionado(null);
  }

  /** Executa um caso de uso que devolve a lista nova e atualiza a tela. */
  async function aplicar(acao: Promise<Ensaio[]>) {
    try {
      setLista(await acao);
    } catch (erro) {
      mostrarAviso(`Erro ao salvar: ${(erro as Error).message}`);
    }
  }

  const ensaio = selecionado ? acharEnsaio(lista, selecionado) : null;

  if (ensaio) {
    return (
      <DetalheDoEnsaio
        ensaio={ensaio}
        membros={membros}
        podeGerenciar={podeGerenciar}
        aoVoltar={voltar}
        aoExcluir={() => {
          voltar();
          aplicar(casos.excluir(lista, ensaio.id));
        }}
        aoAlternarPresenca={(email) => aplicar(casos.alternarPresenca(lista, ensaio.id, email))}
        aoAdicionarMusica={(nome) => aplicar(casos.adicionarMusica(lista, ensaio.id, nome))}
        aoRemoverMusica={(indice) => aplicar(casos.removerMusica(lista, ensaio.id, indice))}
        aoRegistrarTempo={(indice, ms) => aplicar(casos.registrarTempo(lista, ensaio.id, indice, ms))}
      />
    );
  }

  return (
    <>
      <ListaDeEnsaios
        ensaios={lista}
        totalDeMembros={membros.length}
        aoNovo={() => setJanelaNova(true)}
        aoAbrirFerramentas={casos.abrirFerramentas}
        aoAbrir={abrir}
      />
      {janelaNova && (
        <JanelaDeNovoEnsaio
          aoFechar={() => setJanelaNova(false)}
          aoCriar={async (data, nome) => {
            setJanelaNova(false);
            const nova = await casos.criar(lista, data, nome);
            setLista(nova);
            abrir(nova[0].id);
          }}
        />
      )}
    </>
  );
}

export function TelaEnsaios({ casosDeUso }: { casosDeUso: CasosDeUsoDosEnsaios }) {
  return (
    <div className="page">
      <ProvedorDosEnsaios casosDeUso={casosDeUso}>
        <ConteudoDaTela />
      </ProvedorDosEnsaios>
    </div>
  );
}
