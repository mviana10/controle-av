import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HistoricoService } from '../historico/historico.service';

@Injectable()
export class ManutencoesService {
  constructor(
    private prisma: PrismaService,
    private historico: HistoricoService,
  ) {}

  listar(filtros: { status?: string; equipamentoId?: number } = {}) {
    return this.prisma.manutencao.findMany({
      where: { status: filtros.status as any, equipamentoId: filtros.equipamentoId },
      include: { equipamento: true, responsavel: true },
      orderBy: { dataAbertura: 'desc' },
    });
  }

  async criar(dados: {
    equipamentoId: number;
    tipo: 'preventiva' | 'corretiva';
    problema?: string;
    responsavelId?: number;
    proximaPreventiva?: string;
  }) {
    const manutencao = await this.prisma.manutencao.create({
      data: {
        equipamentoId: dados.equipamentoId,
        tipo: dados.tipo,
        problema: dados.problema,
        responsavelId: dados.responsavelId,
        proximaPreventiva: dados.proximaPreventiva ? new Date(dados.proximaPreventiva) : undefined,
      },
    });
    await this.prisma.equipamento.update({
      where: { id: dados.equipamentoId },
      data: { status: 'em_manutencao' },
    });
    await this.historico.registrar({
      equipamentoId: dados.equipamentoId,
      tipoMovimento: 'manutencao_aberta',
      usuarioId: dados.responsavelId,
      descricao: `Manutenção ${dados.tipo} aberta`,
    });
    return manutencao;
  }

  async concluir(id: number, dados: { diagnostico?: string; solucao?: string; custo?: number }) {
    const manutencao = await this.prisma.manutencao.findUnique({ where: { id } });
    if (!manutencao) throw new NotFoundException('Manutenção não encontrada');

    const atualizada = await this.prisma.manutencao.update({
      where: { id },
      data: {
        status: 'concluida',
        dataConclusao: new Date(),
        diagnostico: dados.diagnostico,
        solucao: dados.solucao,
        custo: dados.custo as any,
      },
    });
    await this.prisma.equipamento.update({
      where: { id: manutencao.equipamentoId },
      data: { status: 'disponivel' },
    });
    await this.historico.registrar({
      equipamentoId: manutencao.equipamentoId,
      tipoMovimento: 'manutencao_concluida',
      descricao: 'Manutenção concluída — equipamento liberado',
    });
    return atualizada;
  }
}
