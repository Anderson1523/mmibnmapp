/** Um usuário do app (membro do ministério). */
export interface UsuarioDoApp {
  id: string;
  nome: string;
  email?: string;
  admin?: boolean;
  foto?: string;
  tel?: string;
  wpp_num?: string;
  /** Data de nascimento no formato 'AAAA-MM-DD' (vazia se não informada). */
  nasc?: string;
  /** O telefone é um WhatsApp? */
  wpp?: boolean;
  /** Funções de voz (Soprano, Tenor…). */
  vocal?: string[];
  /** Funções de instrumento/técnica (Violão, Mesa de som…). */
  instr?: string[];
  /** Como a conta foi criada ('google' ou e-mail/senha). */
  origem?: string;
}
