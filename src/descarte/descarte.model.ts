export type TipoResiduo = 'plastico' | 'papel' | 'organico' | 'eletronico' | 'vidro' | 'metal' | 'outros';

export type TipoLocal = 'publico' | 'privado';

export interface PontoDescarte {
  id: string;
  nome: string;
  bairro: string;
  tipo: TipoLocal;
  residuosAceitos: TipoResiduo[];
  latitude: number;
  longitude: number;
  dataCadastro: Date;
}

export interface RegistroDescarte {
  id: string;
  nomeUsuario: string;
  pontoDescarteId: string;
  tipoResiduo: TipoResiduo;
  pesoEmKg: number;
  data: Date;
}

export interface RelatorioDashboard {
  localComMaisRegistros: { nome: string; total: number } | null;
  tipoResiduoMaisFrequente: { tipo: TipoResiduo; total: number } | null;
  mediaDescartesUltimos30Dias: number;
  numeroTotalUsuarios: number;
  totalPontosDescarte: number;
  percentualCrescimentoMesAnterior: number;
}