import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgramacoesService {
  constructor(private prisma: PrismaService) {}

  listar(status?: string) {
    return this.prisma.programacao.findMany({
      where: { status: status as any },
      include: {
        responsavelTecnico: true,
        _count: { select: { movimentacoes: true } },
      },
      orderBy: { dataEvento: 'desc' },
    });
  }

  async buscarPorId(id: number) {
    const prog = await this.prisma.programacao.findUnique({
      where: { id },
      include: {
        responsavelTecnico: true,
        movimentacoes: { include: { equipamento: true } },
      },
    });
    if (!prog) throw new NotFoundException('Programação não encontrada');
    return prog;
  }

  async buscarPorNumero(numero: string) {
    const prog = await this.prisma.programacao.findUnique({
      where: { numero },
      include: { movimentacoes: { include: { equipamento: true } } },
    });
    if (!prog) throw new NotFoundException('Programação não encontrada');
    return prog;
  }

  private async proximoNumero(): Promise<string> {
    const ultima = await this.prisma.programacao.findFirst({
      orderBy: { id: 'desc' },
    });
    const proximo = ultima ? ultima.id + 1 : 1;
    return `#${String(proximo).padStart(4, '0')}`;
  }

  async criar(dados: {
    nomeEvento: string;
    dataEvento: string;
    local?: string;
    solicitante?: string;
    responsavelTecnicoId?: number;
    observacoes?: string;
    tipo?: string;
  }) {
    const numero = await this.proximoNumero();
    return this.prisma.programacao.create({
      data: {
        numero,
        nomeEvento: dados.nomeEvento,
        dataEvento: new Date(dados.dataEvento),
        local: dados.local,
        solicitante: dados.solicitante,
        responsavelTecnicoId: dados.responsavelTecnicoId,
        observacoes: dados.observacoes,
        tipo: dados.tipo || 'Rotativa',
      },
    });
  }

  async atualizar(id: number, dados: {
    nomeEvento: string;
    dataEvento: string;
    local?: string;
    solicitante?: string;
    observacoes?: string;
    tipo: string;
  }) {
    await this.buscarPorId(id);
    return this.prisma.programacao.update({
      where: { id },
      data: { nomeEvento: dados.nomeEvento, dataEvento: new Date(dados.dataEvento), local: dados.local, solicitante: dados.solicitante, observacoes: dados.observacoes, tipo: dados.tipo },
    });
  }

  async excluir(id: number) {
    const programacao = await this.buscarPorId(id);
    if (programacao.movimentacoes.length > 0) {
      throw new ConflictException('Não é possível excluir uma programação com movimentações vinculadas');
    }
    return this.prisma.programacao.delete({ where: { id } });
  }

  async atualizarStatus(id: number, status: string) {
    await this.buscarPorId(id);
    return this.prisma.programacao.update({
      where: { id },
      data: { status: status as any },
    });
  }
}
