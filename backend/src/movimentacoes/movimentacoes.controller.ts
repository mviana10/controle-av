import { Body, Controller, Get, Param, Post, Query, Req, ForbiddenException } from '@nestjs/common';
import { MovimentacoesService } from './movimentacoes.service';

@Controller('movimentacoes')
export class MovimentacoesController {
  constructor(private readonly service: MovimentacoesService) {}

  @Get('pendentes')
  pendentes(@Query('programacaoId') programacaoId: string) {
    return this.service.pendentesPorProgramacao(Number(programacaoId));
  }

  @Post('saida')
  registrarSaida(@Body() body: any, @Req() req: any) {
    if (req.user.perfil === 'consulta') throw new ForbiddenException('Usuários de consulta não podem registrar saídas');
    return this.service.registrarSaida({ ...body, operadorSaidaId: req.user.sub });
  }

  @Post(':id/retorno')
  registrarRetorno(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    if (req.user.perfil === 'consulta') throw new ForbiddenException('Usuários de consulta não podem registrar retornos');
    return this.service.registrarRetorno(Number(id), { ...body, operadorRetornoId: req.user.sub });
  }
}
