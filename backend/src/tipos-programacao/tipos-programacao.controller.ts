import { Body, Controller, Get, Patch, Post, Param } from '@nestjs/common';
import { TiposProgramacaoService } from './tipos-programacao.service';

@Controller('tipos-programacao')
export class TiposProgramacaoController {
  constructor(private readonly service: TiposProgramacaoService) {}

  @Get()
  listar() {
    return this.service.listar();
  }

  @Post()
  criar(@Body('nome') nome: string) {
    return this.service.criar(nome);
  }

  @Patch(':id')
  atualizar(@Param('id') id: string, @Body('nome') nome: string) {
    return this.service.atualizar(Number(id), nome);
  }
}