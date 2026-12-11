import { Controller, Get, Query } from '@nestjs/common';
import { HistoricoService } from './historico.service';

@Controller('historico')
export class HistoricoController {
  constructor(private readonly service: HistoricoService) {}

  @Get()
  listar(
    @Query('equipamentoId') equipamentoId?: string,
    @Query('programacaoId') programacaoId?: string,
    @Query('dataInicio') dataInicio?: string,
    @Query('dataFim') dataFim?: string,
    @Query('tipo') tipo?: string,
    @Query('usuarioId') usuarioId?: string,
    @Query('busca') busca?: string,
  ) {
    return this.service.listar({
      equipamentoId: equipamentoId ? Number(equipamentoId) : undefined,
      programacaoId: programacaoId ? Number(programacaoId) : undefined,
      dataInicio,
      dataFim,
      tipo,
      usuarioId: usuarioId ? Number(usuarioId) : undefined,
      busca,
    });
  }
}
