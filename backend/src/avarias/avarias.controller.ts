import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { AvariasService } from './avarias.service';

@Controller('avarias')
export class AvariasController {
  constructor(private readonly service: AvariasService) {}

  @Get()
  listar(@Query('equipamentoId') equipamentoId?: string) {
    return this.service.listar(equipamentoId ? Number(equipamentoId) : undefined);
  }

  @Post()
  criar(@Body() body: any) {
    return this.service.criar(body);
  }
}
