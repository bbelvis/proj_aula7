import { TipoLocal, TipoResiduo } from './descarte.model';

export class CriarPontoDescarteDto {
  nome: string;
  bairro: string;
  tipo: TipoLocal;
  residuosAceitos: TipoResiduo[];
  latitude: number;
  longitude: number;
}

export class CriarRegistroDescarteDto {
  nomeUsuario: string;
  pontoDescarteId: string;
  tipoResiduo: TipoResiduo;
  pesoEmKg: number;
}

export class FiltroDescarteDto {
  pontoDescarteId?: string;
  tipoResiduo?: TipoResiduo;
  dataInicial?: Date;
  dataFinal?: Date;
  nomeUsuario?: string;
}