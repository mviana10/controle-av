import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, ForbiddenException } from '@nestjs/common';
import { ProgramacoesService } from './programacoes.service';

@Controller('programacoes')
export class ProgramacoesController {
  constructor(private readonly service: ProgramacoesService) {}

  @Get()
  listar(@Query('status') status?: string) {
    return this.service.listar(status);
  }

  @Get('numero/:numero')
  buscarPorNumero(@Param('numero') numero: string) {
    return this.service.buscarPorNumero(numero);
  }

  @Get(':id')
  buscarPorId(@Param('id') id: string) {
    return this.service.buscarPorId(Number(id));
  }

  @Post()
  criar(@Body() body: any) {
    return this.service.criar(body);
  }

  @Patch(':id')
  atualizar(@Param('id') id: string, @Body() body: any) {
    return this.service.atualizar(Number(id), body);
  }

  @Delete(':id')
  excluir(@Param('id') id: string, @Req() req: any) {
    if (req.user.perfil !== 'administrador') throw new ForbiddenException('Apenas administradores podem excluir programações');
    return this.service.excluir(Number(id));
  }

  @Patch(':id/status')
  atualizarStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.service.atualizarStatus(Number(id), status);
  }
}
