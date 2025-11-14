import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import {
  PontoDescarte,
  RegistroDescarte,
  RelatorioDashboard,
  TipoResiduo,
} from './descarte.model';
import { CriarPontoDescarteDto, CriarRegistroDescarteDto, FiltroDescarteDto } from './descarte.dto';

@Injectable()
export class DescarteService {
  private pontosDescarte: PontoDescarte[] = [];
  private registrosDescarte: RegistroDescarte[] = [];

  cadastrarPonto(data: CriarPontoDescarteDto): PontoDescarte {
    const novoPonto: PontoDescarte = {
      id: (this.pontosDescarte.length + 1).toString(),
      ...data,
      dataCadastro: new Date(),
    };
    this.pontosDescarte.push(novoPonto);
    return novoPonto;
  }

  obterPontos(): PontoDescarte[] {
    return this.pontosDescarte;
  }

  registrarDescarte(data: CriarRegistroDescarteDto): RegistroDescarte {
    const ponto = this.pontosDescarte.find((p) => p.id === data.pontoDescarteId);
    if (!ponto) {
      throw new NotFoundException(`Ponto de descarte com ID ${data.pontoDescarteId} não encontrado.`);
    }

    if (!ponto.residuosAceitos.includes(data.tipoResiduo)) {
        throw new BadRequestException(`O ponto ${ponto.nome} não aceita o resíduo: ${data.tipoResiduo}.`);
    }

    const novoRegistro: RegistroDescarte = {
      id: (this.registrosDescarte.length + 1).toString(),
      ...data,
      data: new Date(),
    };
    this.registrosDescarte.push(novoRegistro);
    return novoRegistro;
  }

  consultarHistorico(filtros: FiltroDescarteDto): RegistroDescarte[] {
    let resultados = this.registrosDescarte;

    if (filtros.pontoDescarteId) {
      resultados = resultados.filter((r) => r.pontoDescarteId === filtros.pontoDescarteId);
    }
    if (filtros.tipoResiduo) {
      resultados = resultados.filter((r) => r.tipoResiduo === filtros.tipoResiduo);
    }
    if (filtros.nomeUsuario) {
      resultados = resultados.filter((r) => r.nomeUsuario === filtros.nomeUsuario);
    }

    if (filtros.dataInicial) {
      const inicio = new Date(filtros.dataInicial);
      resultados = resultados.filter((r) => r.data >= inicio);
    }
    if (filtros.dataFinal) {
      const fim = new Date(filtros.dataFinal);
      fim.setHours(23, 59, 59, 999);
      resultados = resultados.filter((r) => r.data <= fim);
    }

    return resultados.sort((a, b) => b.data.getTime() - a.data.getTime());
  }

  obterRelatorio(): RelatorioDashboard {
    const hoje = new Date();
    const trintaDiasAtras = new Date();
    trintaDiasAtras.setDate(hoje.getDate() - 30);

    const sessentaDiasAtras = new Date(trintaDiasAtras);
    sessentaDiasAtras.setDate(sessentaDiasAtras.getDate() - 30);

    const contagemPorPonto = this.registrosDescarte.reduce((acc, registro) => {
      acc[registro.pontoDescarteId] = (acc[registro.pontoDescarteId] || 0) + 1;
      return acc;
    }, {});

    let localComMaisRegistros: RelatorioDashboard['localComMaisRegistros'] = null;
    let maxRegistros = 0;

    for (const pontoId in contagemPorPonto) {
      if (contagemPorPonto[pontoId] > maxRegistros) {
        maxRegistros = contagemPorPonto[pontoId];
        const nomePonto = this.pontosDescarte.find(p => p.id === pontoId)?.nome || `ID ${pontoId}`;
        localComMaisRegistros = { nome: nomePonto, total: maxRegistros };
      }
    }

    const contagemPorResiduo = this.registrosDescarte.reduce((acc, registro) => {
      acc[registro.tipoResiduo] = (acc[registro.tipoResiduo] || 0) + 1;
      return acc;
    }, {} as Record<TipoResiduo, number>);

    let tipoResiduoMaisFrequente: RelatorioDashboard['tipoResiduoMaisFrequente'] = null;
    let maxFrequencia = 0;

    for (const tipo in contagemPorResiduo) {
      if (contagemPorResiduo[tipo as TipoResiduo] > maxFrequencia) {
        maxFrequencia = contagemPorResiduo[tipo as TipoResiduo];
        tipoResiduoMaisFrequente = { tipo: tipo as TipoResiduo, total: maxFrequencia };
      }
    }

    const descartesUltimos30Dias = this.registrosDescarte.filter(
      (r) => r.data >= trintaDiasAtras,
    );
    const mediaDescartesUltimos30Dias = descartesUltimos30Dias.length / 30;

    const usuariosUnicos = new Set(this.registrosDescarte.map((r) => r.nomeUsuario.toLowerCase()));
    const numeroTotalUsuarios = usuariosUnicos.size;

    const totalPontosDescarte = this.pontosDescarte.length;

    const descartesMesAtual = descartesUltimos30Dias.length;
    const descartesMesAnterior = this.registrosDescarte.filter(
      (r) => r.data >= sessentaDiasAtras && r.data < trintaDiasAtras,
    ).length;

    let percentualCrescimentoMesAnterior = 0;
    if (descartesMesAnterior > 0) {
      percentualCrescimentoMesAnterior =
        ((descartesMesAtual - descartesMesAnterior) / descartesMesAnterior) * 100;
    } else if (descartesMesAtual > 0) {
        percentualCrescimentoMesAnterior = 100; 
    }

    return {
      localComMaisRegistros,
      tipoResiduoMaisFrequente,
      mediaDescartesUltimos30Dias: parseFloat(mediaDescartesUltimos30Dias.toFixed(2)),
      numeroTotalUsuarios,
      totalPontosDescarte,
      percentualCrescimentoMesAnterior: parseFloat(percentualCrescimentoMesAnterior.toFixed(2)),
    };
  }
}