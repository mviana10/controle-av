import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ManutencoesService } from './manutencoes.service';

@Controller('manutencoes')
export class ManutencoesController {
  constructor(private readonly service: ManutencoesService) {}

  @Get()
  listar(@Query('status') status?: string, @Query('equipamentoId') equipamentoId?: string) {
    return this.service.listar({
      status,
      equipamentoId: equipamentoId ? Number(equipamentoId) : undefined,
    });
  }

  @Post()
  criar(@Body() body: any) {
    return this.service.criar(body);
  }

  @Patch(':id/concluir')
  concluir(@Param('id') id: string, @Body() body: any) {
    return this.service.concluir(Number(id), body);
  }
}
