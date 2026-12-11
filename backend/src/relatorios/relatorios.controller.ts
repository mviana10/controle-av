import { Controller, Get } from '@nestjs/common';
import { RelatoriosService } from './relatorios.service';

@Controller('relatorios')
export class RelatoriosController {
  constructor(private readonly service: RelatoriosService) {}

  @Get('resumo')
  resumo() { return this.service.resumo(); }

  @Get('movimentacoes')
  movimentacoes() { return this.service.movimentacoes(); }
}
