import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TipoMovimentoHistorico } from '@prisma/client';

@Injectable()
export class HistoricoService {
  constructor(private prisma: PrismaService) {}

  async registrar(params: {
    equipamentoId: number;
    tipoMovimento: TipoMovimentoHistorico;
    programacaoId?: number;
    usuarioId?: number;
    descricao?: string;
  }) {
    return this.prisma.historico.create({
      data: {
        equipamentoId: params.equipamentoId,
        tipoMovimento: params.tipoMovimento,
        programacaoId: params.programacaoId,
        usuarioId: params.usuarioId,
        descricao: params.descricao,
      },
    });
  }

  async listar(filtros: {
    equipamentoId?: number;
    programacaoId?: number;
    dataInicio?: string;
    dataFim?: string;
    tipo?: string;
    usuarioId?: number;
    busca?: string;
  }) {
    return this.prisma.historico.findMany({
      where: {
        equipamentoId: filtros.equipamentoId,
        programacaoId: filtros.programacaoId,
        tipoMovimento: filtros.tipo as TipoMovimentoHistorico | undefined,
        usuarioId: filtros.usuarioId,
        OR: filtros.busca ? [
          { descricao: { contains: filtros.busca, mode: 'insensitive' } },
          { equipamento: { descricao: { contains: filtros.busca, mode: 'insensitive' } } },
          { equipamento: { patrimonio: { contains: filtros.busca, mode: 'insensitive' } } },
        ] : undefined,
        dataHora: {
          gte: filtros.dataInicio ? new Date(filtros.dataInicio) : undefined,
          lte: filtros.dataFim ? new Date(`${filtros.dataFim}T23:59:59.999`) : undefined,
        },
      },
      include: {
        equipamento: { select: { descricao: true, patrimonio: true, codigoBarras: true } },
        programacao: { select: { numero: true, nomeEvento: true } },
        usuario: { select: { nome: true } },
      },
      orderBy: { dataHora: 'desc' },
      take: 200,
    });
  }
}
