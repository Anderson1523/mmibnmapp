/** Janela de edição dos dados do perfil (nome, nascimento, telefone, funções). */
import { useState } from 'react';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import { mascararTelefone, rotuloDaFuncao } from '../../dominio/perfil';
import { FUNCOES_INSTRUMENTO, FUNCOES_VOCAL, type DadosDoPerfil } from '../../dominio/tipos';

interface Propriedades {
  usuario: UsuarioDoApp;
  aoFechar: () => void;
  aoSalvar: (dados: DadosDoPerfil) => void;
}

function alternar(lista: string[], valor: string): string[] {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
}

export function JanelaEditarPerfil({ usuario, aoFechar, aoSalvar }: Propriedades) {
  const [nome, setNome] = useState(usuario.nome || '');
  const [nasc, setNasc] = useState(usuario.nasc || '');
  const [tel, setTel] = useState(mascararTelefone(usuario.tel || ''));
  const [wpp, setWpp] = useState(!!usuario.wpp);
  const [vocal, setVocal] = useState<string[]>(usuario.vocal ? [...usuario.vocal] : []);
  const [instr, setInstr] = useState<string[]>(usuario.instr ? [...usuario.instr] : []);

  function salvar() {
    aoSalvar({ nome: nome.trim() || usuario.nome || '', nasc, tel, wpp, vocal, instr });
  }

  return (
    <Janela
      titulo="Editar perfil"
      aoFechar={aoFechar}
      travada
      botoes={
        <>
          <Botao variante="secundario" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao variante="principal" onClick={salvar}>
            Salvar
          </Botao>
        </>
      }
    >
      <div className="field">
        <label htmlFor="ePnome">Nome completo</label>
        <input id="ePnome" value={nome} onChange={(e) => setNome(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="ePnasc">Data de nascimento</label>
        <input id="ePnasc" type="date" value={nasc} onChange={(e) => setNasc(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="ePtel">Telefone</label>
        <input id="ePtel" value={tel} inputMode="tel" onChange={(e) => setTel(mascararTelefone(e.target.value))} />
        <label className="check-inline">
          <input type="checkbox" checked={wpp} onChange={(e) => setWpp(e.target.checked)} /> É WhatsApp
        </label>
      </div>
      <div className="field">
        <label>Função no MM</label>
        <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4 }}>🎤 Vocalista</div>
        {FUNCOES_VOCAL.map((v) => (
          <label key={v} className="check-inline">
            <input type="checkbox" checked={vocal.includes(v)} onChange={() => setVocal((lista) => alternar(lista, v))} /> {v}
          </label>
        ))}
        <div style={{ fontSize: 12, fontWeight: 700, marginTop: 8 }}>🎸 Instrumentista / 🎛️ Técnica</div>
        {FUNCOES_INSTRUMENTO.map((v) => (
          <label key={v} className="check-inline">
            <input type="checkbox" checked={instr.includes(v)} onChange={() => setInstr((lista) => alternar(lista, v))} />{' '}
            {rotuloDaFuncao(v)}
          </label>
        ))}
      </div>
    </Janela>
  );
}
