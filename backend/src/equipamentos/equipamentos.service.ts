import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HistoricoService } from '../historico/historico.service';
import { CriarEquipamentoDto, AtualizarEquipamentoDto } from './dto';

@Injectable()
export class EquipamentosService {
  constructor(
    private prisma: PrismaService,
    private historico: HistoricoService,
  ) {}

  listar(filtros: { categoriaId?: number; status?: string; busca?: string }) {
    return this.prisma.equipamento.findMany({
      where: {
        categoriaId: filtros.categoriaId,
        status: filtros.status as any,
        OR: filtros.busca
          ? [
              { descricao: { contains: filtros.busca, mode: 'insensitive' } },
              { patrimonio: { contains: filtros.busca, mode: 'insensitive' } },
              { codigoBarras: { contains: filtros.busca, mode: 'insensitive' } },
            ]
          : undefined,
      },
      include: { categoria: true },
      orderBy: { descricao: 'asc' },
    });
  }

  async buscarPorId(id: number) {
    const equip = await this.prisma.equipamento.findUnique({
      where: { id },
      include: { categoria: true },
    });
    if (!equip) throw new NotFoundException('Equipamento não encontrado');
    return equip;
  }

  /**
   * Núcleo do fluxo por código de barras: uma leitura (código de barras
   * OU patrimônio, para permitir digitação manual como fallback) resolve
   * o equipamento completo em uma única chamada.
   */
  async buscarPorCodigo(codigo: string) {
    const equip = await this.prisma.equipamento.findFirst({
      where: {
        OR: [{ codigoBarras: codigo }, { patrimonio: codigo }],
      },
      include: { categoria: true },
    });
    if (!equip) {
      throw new NotFoundException(
        `Nenhum equipamento encontrado para o código "${codigo}"`,
      );
    }
    return equip;
  }

  async criar(dto: CriarEquipamentoDto, usuarioId?: number) {
    const equip = await this.prisma.equipamento.create({ data: dto });
    await this.historico.registrar({
      equipamentoId: equip.id,
      tipoMovimento: 'cadastro',
      usuarioId,
      descricao: `Equipamento cadastrado: ${equip.descricao} (${equip.patrimonio})`,
    });
    return equip;
  }

  async atualizar(id: number, dto: AtualizarEquipamentoDto, usuarioId?: number) {
    await this.buscarPorId(id);
    const equip = await this.prisma.equipamento.update({
      where: { id },
      data: dto as any,
    });
    await this.historico.registrar({
      equipamentoId: equip.id,
      tipoMovimento: 'edicao',
      usuarioId,
      descricao: 'Cadastro do equipamento atualizado',
    });
    return equip;
  }

  async indicadores() {
    const [total, disponivel, emUso, emManutencao, reservado, baixado, porCategoria] =
      await Promise.all([
        this.prisma.equipamento.count(),
        this.prisma.equipamento.count({ where: { status: 'disponivel' } }),
        this.prisma.equipamento.count({ where: { status: 'em_uso' } }),
        this.prisma.equipamento.count({ where: { status: 'em_manutencao' } }),
        this.prisma.equipamento.count({ where: { status: 'reservado' } }),
        this.prisma.equipamento.count({ where: { status: 'baixado' } }),
        this.prisma.equipamento.groupBy({
          by: ['categoriaId'],
          _count: { _all: true },
        }),
      ]);
    return { total, disponivel, emUso, emManutencao, reservado, baixado, porCategoria };
  }
}
