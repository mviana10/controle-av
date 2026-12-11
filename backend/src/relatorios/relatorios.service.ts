import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RelatoriosService {
  constructor(private prisma: PrismaService) {}

  async resumo() {
    const [equipamentos, movimentacoes, manutencoes, inventarios, porStatus] = await Promise.all([
      this.prisma.equipamento.count(),
      this.prisma.movimentacao.count(),
      this.prisma.manutencao.count({ where: { status: { not: 'concluida' } } }),
      this.prisma.inventario.count(),
      this.prisma.equipamento.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    return { equipamentos, movimentacoes, manutencoesAbertas: manutencoes, inventarios, porStatus };
  }

  movimentacoes() {
    return this.prisma.movimentacao.findMany({
      include: { equipamento: true, programacao: true, operadorSaida: true, operadorRetorno: true, usuarioUtilizacao: true },
      orderBy: { dataSaida: 'desc' },
      take: 500,
    });
  }
}
