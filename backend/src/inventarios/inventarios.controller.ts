import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { InventariosService } from './inventarios.service';

@Controller('inventarios')
export class InventariosController {
  constructor(private readonly service: InventariosService) {}

  @Post()
  iniciar(@Body() body: any) {
    return this.service.iniciar(body);
  }

  @Get(':id')
  buscar(@Param('id') id: string) {
    return this.service.buscar(Number(id));
  }

  @Post(':id/ler/:codigo')
  conferirLeitura(@Param('id') id: string, @Param('codigo') codigo: string) {
    return this.service.conferirLeitura(Number(id), codigo);
  }

  @Patch(':id/finalizar')
  finalizar(@Param('id') id: string) {
    return this.service.finalizar(Number(id));
  }
}
