import { Body, Controller, Get, Post } from '@nestjs/common';
import { CategoriasService } from './categorias.service';

@Controller('categorias')
export class CategoriasController {
  constructor(private readonly service: CategoriasService) {}

  @Get()
  listar() {
    return this.service.listar();
  }

  @Post()
  criar(@Body('nome') nome: string) {
    return this.service.criar(nome);
  }
}
