/** LISTA DE ENSAIOS — um cartão por ensaio, com resumo de presença e músicas. */
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { ensaiosOrdenados, formatarDataDoEnsaio } from '../../dominio/ensaio';
import type { Ensaio } from '../../dominio/tipos';

interface PropriedadesDaLista {
  ensaios: Ensaio[];
  totalDeMembros: number;
  aoNovo: () => void;
  aoAbrirFerramentas: () => void;
  aoAbrir: (id: string) => void;
}

export function ListaDeEnsaios({ ensaios, totalDeMembros, aoNovo, aoAbrirFerramentas, aoAbrir }: PropriedadesDaLista) {
  const lista = ensaiosOrdenados(ensaios);

  return (
    <div className="en-tela">
      <h1 className="en-titulo">🎼 Ensaios</h1>
      <div className="en-acoes">
        <Botao variante="marca" icone="mais" onClick={aoNovo}>Novo ensaio</Botao>
        <Botao variante="secundario" onClick={aoAbrirFerramentas}>🎛 Metrônomo / afinador</Botao>
      </div>

      {lista.length ? (
        <ul className="en-lista">
          {lista.map((ensaio) => (
            <li key={ensaio.id}>
              <button type="button" className="en-card" onClick={() => aoAbrir(ensaio.id)}>
                <span className="en-card__nome">{ensaio.nome || 'Ensaio'}</span>
                <span className="en-card__info">
                  📅 {formatarDataDoEnsaio(ensaio.data)} · ✅ {ensaio.presentes.length}/{totalDeMembros} presentes · 🎵 {ensaio.musicas.length} música(s)
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ui-vazio">🎼<br />Nenhum ensaio ainda. Toque em <b>Novo ensaio</b> para começar a lista.</p>
      )}
    </div>
  );
}
