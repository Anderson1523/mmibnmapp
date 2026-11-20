/** VISÃO GERAL — os cartões das seções, agrupados (ex.: Instrumentos). */
import { SECOES } from '../../dominio/secoes';
import type { Material } from '../../dominio/tipos';

interface PropriedadesDaVisaoGeral {
  materiais: Material[];
  ehAdmin: boolean;
  aoAbrirSecao: (secaoId: string) => void;
}

function contarDaSecao(materiais: Material[], secaoId: string): number {
  return materiais.filter((material) => material.secao === secaoId).length;
}

export function VisaoGeral({ materiais, ehAdmin, aoAbrirSecao }: PropriedadesDaVisaoGeral) {
  // Junta as seções em "linhas": cada grupo vira um título + uma grade.
  const blocos: { grupo?: string; secoes: typeof SECOES }[] = [];
  for (const secao of SECOES) {
    const ultimo = blocos[blocos.length - 1];
    if (ultimo && ultimo.grupo === secao.grupo) ultimo.secoes.push(secao);
    else blocos.push({ grupo: secao.grupo, secoes: [secao] });
  }

  return (
    <div className="ac-tela">
      <h1 className="ac-titulo">🎓 Academia de Música</h1>
      <p className="ac-intro">
        Materiais de estudo do ministério: aulas em vídeo, PDFs e links selecionados
        {ehAdmin && <> · <b>você é ADM e pode adicionar conteúdos</b></>}.
      </p>
      {blocos.map((bloco, posicao) => (
        <div key={bloco.grupo ?? `bloco-${posicao}`}>
          {bloco.grupo && <div className="ac-grupo">{bloco.grupo}</div>}
          <div className="ac-grade">
            {bloco.secoes.map((secao) => {
              const quantidade = contarDaSecao(materiais, secao.id);
              return (
                <button type="button" key={secao.id} className="ac-cartao" onClick={() => aoAbrirSecao(secao.id)}>
                  <span className="ac-cartao__ic">{secao.icone}</span>
                  <span className="ac-cartao__nm">{secao.nome}</span>
                  <span className="ac-cartao__ct">{quantidade ? `${quantidade} material${quantidade > 1 ? 'is' : ''}` : 'em breve'}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
