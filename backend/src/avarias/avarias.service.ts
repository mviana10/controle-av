import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AvariasService {
  constructor(private prisma: PrismaService) {}

  listar(equipamentoId?: number) {
    return this.prisma.avaria.findMany({
      where: { equipamentoId },
      include: { equipamento: true, manutencoes: true },
      orderBy: { registradoEm: 'desc' },
    });
  }

  criar(dados: { equipamentoId: number; descricao: string; registradoPorId?: number }) {
    return this.prisma.avaria.create({ data: dados });
  }
}
