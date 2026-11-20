/** Um usuário do app (membro do ministério). */
export interface UsuarioDoApp {
  id: string;
  nome: string;
  email?: string;
  admin?: boolean;
  foto?: string;
  tel?: string;
  wpp_num?: string;
}
