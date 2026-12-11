import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriasService {
  constructor(private prisma: PrismaService) {}

  listar() {
    return this.prisma.categoria.findMany({ orderBy: { nome: 'asc' } });
  }

  criar(nome: string) {
    return this.prisma.categoria.create({ data: { nome } });
  }
}
