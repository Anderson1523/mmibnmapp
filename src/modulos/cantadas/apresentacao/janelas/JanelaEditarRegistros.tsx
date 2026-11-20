/**
 * EDITAR REGISTROS (ADM) — lista todos os registros com busca, permite
 * editar os campos ou excluir. (Vem do antigo temp-acervo.js.)
 */
import { useEffect, useMemo, useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { BotaoIcone } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { confirmar } from '@/compartilhado/apresentacao/navegador';
import { semAcento } from '../../dominio/texto';
import type { DadosDoRegistro, RegistroEditavel } from '../../dominio/tipos';
import { usarCantadas } from '../contexto';

const CAMPOS: { chave: keyof DadosDoRegistro; rotulo: string; dica?: string }[] = [
  { chave: 'musica', rotulo: 'Música' },
  { chave: 'artista', rotulo: 'Artista' },
  { chave: 'data', rotulo: 'Data (dd/mm/aaaa)', dica: '05/12/2026' },
  { chave: 'dia', rotulo: 'Dia', dica: 'SÁBADO' },
  { chave: 'evento', rotulo: 'Evento' },
  { chave: 'tom', rotulo: 'Tom' },
  { chave: 'web', rotulo: 'Link (web/YouTube)' },
  { chave: 'cantor', rotulo: 'Cantor(a) escalado(a)' },
];

function paraFormulario(registro: RegistroEditavel): DadosDoRegistro {
  return {
    musica: registro.musica ?? '', artista: registro.artista ?? '', data: registro.data ?? '',
    dia: registro.dia ?? '', evento: registro.evento ?? '', tom: registro.tom ?? '',
    web: registro.web ?? '', cantor: registro.cantor ?? '',
  };
}

export function JanelaEditarRegistros({ aoFechar, aoMudou }: { aoFechar: () => void; aoMudou: () => void }) {
  const casos = usarCantadas();
  const [registros, setRegistros] = useState<RegistroEditavel[] | null>(null);
  const [busca, setBusca] = useState('');
  const [editando, setEditando] = useState<RegistroEditavel | null>(null);
  const [form, setForm] = useState<DadosDoRegistro | null>(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    casos
      .buscarRegistrosEditaveis()
      .then(setRegistros)
      .catch((e: Error) => {
        setErro(e.message);
        setRegistros([]);
      });
  }, [casos]);

  const filtrados = useMemo(() => {
    if (!registros) return [];
    const termo = semAcento(busca);
    if (!termo) return registros;
    return registros.filter((r) => semAcento([r.musica, r.artista, r.evento, r.data, r.dia].join(' ')).includes(termo));
  }, [registros, busca]);

  function abrirEdicao(registro: RegistroEditavel) {
    setEditando(registro);
    setForm(paraFormulario(registro));
  }

  async function salvar() {
    if (!editando || !form) return;
    const resultado = await casos.salvarRegistro(editando.id, form).catch((e: Error) => ({ ok: false as const, mensagem: e.message }));
    if (!resultado.ok) return mostrarAviso(resultado.mensagem);
    setRegistros((atuais) => (atuais || []).map((r) => (r.id === editando.id ? { ...r, ...form } : r)));
    casos.ressincronizar();
    aoMudou();
    mostrarAviso('Registro atualizado ✓');
    setEditando(null);
    setForm(null);
  }

  function excluir(registro: RegistroEditavel) {
    if (!confirmar(`Excluir o registro "${registro.musica || ''}"${registro.data ? ` de ${registro.data}` : ''}?`)) return;
    setRegistros((atuais) => (atuais || []).filter((r) => r.id !== registro.id));
    mostrarAviso('Registro excluído.');
    casos
      .excluirRegistro(registro.id)
      .then(() => {
        casos.ressincronizar();
        aoMudou();
      })
      .catch((e: Error) => mostrarAviso(`Erro ao excluir: ${e.message}`));
  }

  // --- formulário de edição ---
  if (editando && form) {
    return (
      <Janela
        titulo="✏️ Editar registro"
        aoFechar={aoFechar}
        travada
        botoes={
          <>
            <Botao variante="secundario" onClick={() => { setEditando(null); setForm(null); }}>← Voltar</Botao>
            <Botao variante="principal" onClick={salvar}>💾 Salvar</Botao>
          </>
        }
      >
        <div className="ui-formulario">
          {CAMPOS.map((campo) => (
            <label className="ui-campo" key={campo.chave}>
              <span className="ui-campo__rotulo">{campo.rotulo}</span>
              <input
                className="ui-entrada"
                value={form[campo.chave]}
                placeholder={campo.dica}
                onChange={(e) => setForm({ ...form, [campo.chave]: e.target.value })}
              />
            </label>
          ))}
        </div>
      </Janela>
    );
  }

  // --- lista ---
  return (
    <Janela titulo="✏️ Editar registros" aoFechar={aoFechar} botoes={<Botao variante="secundario" onClick={aoFechar}>Fechar</Botao>}>
      <p className="ui-campo__ajuda">Toque em ✏️ para editar os campos. Use 🗑 para excluir.</p>
      <input className="ui-entrada" type="search" placeholder="🔎 Buscar registro…" value={busca} onChange={(e) => setBusca(e.target.value)} />
      {registros === null ? (
        <p className="ui-vazio">Carregando…</p>
      ) : erro ? (
        <p className="ui-vazio">Erro: {erro}</p>
      ) : (
        <div className="ct-ed-lista">
          {filtrados.length ? (
            filtrados.map((registro) => (
              <div className="ct-ed-r" key={registro.id}>
                <span className="tx">
                  <b>{registro.musica || '(sem música)'}</b>
                  <small>
                    {registro.data || 'sem data'}
                    {registro.dia && ` · ${registro.dia}`}
                    {registro.evento && ` · ${registro.evento}`}
                    {registro.artista && ` · ${registro.artista}`}
                  </small>
                </span>
                <BotaoIcone icone="lapis" rotulo="Editar" onClick={() => abrirEdicao(registro)} />
                <BotaoIcone icone="lixeira" rotulo="Excluir" tom="negativo" onClick={() => excluir(registro)} />
              </div>
            ))
          ) : (
            <div className="ct-ed-r"><span className="tx"><b>Nenhum registro.</b></span></div>
          )}
        </div>
      )}
    </Janela>
  );
}
