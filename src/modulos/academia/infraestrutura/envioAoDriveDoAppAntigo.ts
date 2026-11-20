/** Envio ao Google Drive, usando o Drive já configurado no app antigo. */
import { conectarDrive, driveConectado, driveDisponivel, enviarAoDrive } from '@/ponte/appAntigo';
import { PASTA_DA_ACADEMIA_NO_DRIVE } from '../dominio/material';
import type { EnvioAoDrive } from '../aplicacao/portas';

export const envioAoDriveDoAppAntigo: EnvioAoDrive = {
  disponivel: driveDisponivel,
  conectado: driveConectado,
  conectar: conectarDrive,
  async enviar(arquivo, nome, aoProgredir) {
    const idDoArquivo = await enviarAoDrive(arquivo, nome, PASTA_DA_ACADEMIA_NO_DRIVE, aoProgredir);
    return `https://drive.google.com/file/d/${idDoArquivo}/view`;
  },
};
