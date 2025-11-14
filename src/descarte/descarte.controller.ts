import { Controller, Post, Body, Get, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { DescarteService } from './descarte.service';
import { CriarPontoDescarteDto, CriarRegistroDescarteDto, FiltroDescarteDto } from './descarte.dto';
import type { PontoDescarte, RegistroDescarte, RelatorioDashboard } from './descarte.model';

@Controller('descarte')
export class DescarteController {
  constructor(private readonly descarteService: DescarteService) {}

  @Get('pontos')
  @HttpCode(HttpStatus.OK)
  obterPontos(): PontoDescarte[] {
    return this.descarteService.obterPontos();
  }
  
  @Post('pontos')
  @HttpCode(HttpStatus.CREATED)
  cadastrarPonto(@Body() criarPontoDto: CriarPontoDescarteDto): PontoDescarte {
    return this.descarteService.cadastrarPonto(criarPontoDto);
  }

  @Post('registro')
  @HttpCode(HttpStatus.CREATED)
  registrarDescarte(@Body() criarRegistroDto: CriarRegistroDescarteDto): RegistroDescarte {
    return this.descarteService.registrarDescarte(criarRegistroDto);
  }

  @Get('historico')
  @HttpCode(HttpStatus.OK)
  consultarHistorico(@Query() filtros: FiltroDescarteDto): RegistroDescarte[] {
    return this.descarteService.consultarHistorico(filtros);
  }

  @Get('relatorio')
  @HttpCode(HttpStatus.OK)
  obterRelatorio(): RelatorioDashboard {
    return this.descarteService.obterRelatorio();
  }
}