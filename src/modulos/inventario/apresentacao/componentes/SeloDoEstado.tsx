/** SELO DO ESTADO — chip colorido (ex.: "Bom", "Ruim") com a cor do estado. */
import { corDoEstado } from '../../dominio/categorias';

export function SeloDoEstado({ estado }: { estado: string | null | undefined }) {
  if (!estado) return <span className="inv-item__qtd">—</span>;
  return (
    <span className="inv-selo-estado" style={{ background: corDoEstado(estado) }}>
      {estado}
    </span>
  );
}
