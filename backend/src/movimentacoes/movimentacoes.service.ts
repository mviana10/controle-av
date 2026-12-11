import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HistoricoService } from '../historico/historico.service';

@Injectable()
export class MovimentacoesService {
  constructor(
    private prisma: PrismaService,
    private historico: HistoricoService,
  ) {}

  /** Lista os itens ainda pendentes de retorno de uma programação. */
  async pendentesPorProgramacao(programacaoId: number) {
    return this.prisma.movimentacao.findMany({
      where: { programacaoId, dataRetorno: null },
      include: { equipamento: true },
    });
  }

  /**
   * Registra a SAÍDA de um equipamento para uma programação.
   * Chamado a cada leitura de código de barras na tela de Separação.
   * Regras: o equipamento precisa estar "disponivel"; ao final, vira "em_uso".
   */
  async registrarSaida(params: {
    programacaoId: number;
    equipamentoId: number;
    operadorSaidaId?: number;
    usuarioUtilizacaoId?: number;
    checklistSaida?: any;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const equipamento = await tx.equipamento.findUnique({ where: { id: params.equipamentoId } });
      if (!equipamento) throw new NotFoundException('Equipamento não encontrado');
      const programacao = await tx.programacao.findUnique({ where: { id: params.programacaoId } });
      if (!programacao) throw new NotFoundException('Programação não encontrada');
      const atualizada = await tx.equipamento.updateMany({
        where: { id: params.equipamentoId, status: 'disponivel' },
        data: { status: 'em_uso' },
      });
      if (atualizada.count !== 1) throw new BadRequestException(`Equipamento não está disponível — status atual: ${equipamento.status}`);
      const movimentacao = await tx.movimentacao.create({
        data: {
          programacaoId: params.programacaoId,
          equipamentoId: params.equipamentoId,
          dataSaida: new Date(),
          operadorSaidaId: params.operadorSaidaId,
          usuarioUtilizacaoId: params.usuarioUtilizacaoId || params.operadorSaidaId,
          checklistSaida: params.checklistSaida,
        },
      });
      await tx.historico.create({
        data: { equipamentoId: params.equipamentoId, programacaoId: params.programacaoId, tipoMovimento: 'saida', usuarioId: params.operadorSaidaId, descricao: `Saída para a programação ${programacao.numero} — ${programacao.nomeEvento}` },
      });
      return movimentacao;
    });
  }

  /**
   * Registra o RETORNO de um equipamento (checklist de retorno).
   * Condição "ok" -> equipamento volta a "disponivel".
   * Condição "avariado"/"manutencao" -> "em_manutencao" + abre Avaria automaticamente.
   * Condição "extraviado" -> "baixado".
   */
  async registrarRetorno(movimentacaoId: number, params: {
    condicaoRetorno: 'ok' | 'avariado' | 'extraviado' | 'manutencao';
    operadorRetornoId?: number;
    checklistRetorno?: any;
    observacao?: string;
  }) {
    const mov = await this.prisma.movimentacao.findUnique({
      where: { id: movimentacaoId },
      include: { equipamento: true },
    });
    if (!mov) throw new NotFoundException('Movimentação não encontrada');
    if (mov.dataRetorno) {
      throw new BadRequestException('Este item já teve o retorno registrado');
    }

    const novoStatus =
      params.condicaoRetorno === 'ok'
        ? 'disponivel'
        : params.condicaoRetorno === 'extraviado'
        ? 'baixado'
        : 'em_manutencao';

    return this.prisma.$transaction(async (tx) => {
      const movimentacaoAtualizada = await tx.movimentacao.update({
        where: { id: movimentacaoId },
        data: {
          dataRetorno: new Date(), operadorRetornoId: params.operadorRetornoId,
          condicaoRetorno: params.condicaoRetorno, checklistRetorno: params.checklistRetorno,
          observacao: params.observacao,
        },
      });
      await tx.equipamento.update({ where: { id: mov.equipamentoId }, data: { status: novoStatus } });
      await tx.historico.create({
        data: { equipamentoId: mov.equipamentoId, programacaoId: mov.programacaoId, tipoMovimento: 'retorno', usuarioId: params.operadorRetornoId, descricao: `Retorno registrado — condição: ${params.condicaoRetorno}` },
      });
      if (params.condicaoRetorno === 'avariado' || params.condicaoRetorno === 'manutencao') {
        const avaria = await tx.avaria.create({
          data: { equipamentoId: mov.equipamentoId, movimentacaoId: mov.id, descricao: params.observacao || 'Avaria identificada na conferência de retorno', registradoPorId: params.operadorRetornoId },
        });
        await tx.manutencao.create({ data: { equipamentoId: mov.equipamentoId, avariaId: avaria.id, tipo: 'corretiva', problema: params.observacao, responsavelId: params.operadorRetornoId, status: 'aberta' } });
        await tx.historico.create({ data: { equipamentoId: mov.equipamentoId, tipoMovimento: 'avaria', usuarioId: params.operadorRetornoId, descricao: 'Avaria registrada automaticamente a partir do checklist de retorno' } });
      }
      return movimentacaoAtualizada;
    });
    /*
      this.prisma.movimentacao.update({
        where: { id: movimentacaoId },
        data: {
          dataRetorno: new Date(),
          operadorRetornoId: params.operadorRetornoId,
          condicaoRetorno: params.condicaoRetorno,
          checklistRetorno: params.checklistRetorno,
          observacao: params.observacao,
        },
      }),
      this.prisma.equipamento.update({
        where: { id: mov.equipamentoId },
        data: { status: novoStatus },
      }),
    ]);

    await this.historico.registrar({
      equipamentoId: mov.equipamentoId,
      programacaoId: mov.programacaoId,
      tipoMovimento: 'retorno',
      usuarioId: params.operadorRetornoId,
      descricao: `Retorno registrado — condição: ${params.condicaoRetorno}`,
    });

    // Avaria/manutenção aberta automaticamente, evitando passo manual duplicado
    if (params.condicaoRetorno === 'avariado' || params.condicaoRetorno === 'manutencao') {
      const avaria = await this.prisma.avaria.create({
        data: {
          equipamentoId: mov.equipamentoId,
          movimentacaoId: mov.id,
          descricao: params.observacao || 'Avaria identificada na conferência de retorno',
          registradoPorId: params.operadorRetornoId,
        },
      });
      await this.prisma.manutencao.create({
        data: {
          equipamentoId: mov.equipamentoId,
          avariaId: avaria.id,
          tipo: 'corretiva',
          problema: params.observacao,
          responsavelId: params.operadorRetornoId,
          status: 'aberta',
        },
      });
      await this.historico.registrar({
        equipamentoId: mov.equipamentoId,
        tipoMovimento: 'avaria',
        usuarioId: params.operadorRetornoId,
        descricao: 'Avaria registrada automaticamente a partir do checklist de retorno',
      });
    }

    return movimentacaoAtualizada; */
  }
}
