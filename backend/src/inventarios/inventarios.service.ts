import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HistoricoService } from '../historico/historico.service';

@Injectable()
export class InventariosService {
  constructor(
    private prisma: PrismaService,
    private historico: HistoricoService,
  ) {}

  /**
   * Inicia um inventário já pré-carregando os equipamentos esperados
   * naquela localização (todo o restante é feito por leitura de código
   * de barras, sem digitação manual).
   */
  async iniciar(dados: { local: string; iniciadoPorId?: number }) {
    const equipamentosEsperados = await this.prisma.equipamento.findMany({
      where: dados.local ? { localizacao: dados.local } : {},
    });

    const inventario = await this.prisma.inventario.create({
      data: { local: dados.local, iniciadoPorId: dados.iniciadoPorId },
    });

    await this.prisma.inventarioItem.createMany({
      data: equipamentosEsperados.map((e) => ({
        inventarioId: inventario.id,
        equipamentoId: e.id,
      })),
    });

    return this.buscar(inventario.id);
  }

  async buscar(id: number) {
    const inv = await this.prisma.inventario.findUnique({
      where: { id },
      include: { itens: { include: { equipamento: true } } },
    });
    if (!inv) throw new NotFoundException('Inventário não encontrado');
    return inv;
  }

  /** Cada leitura de código de barras confere um item do inventário. */
  async conferirLeitura(inventarioId: number, codigo: string) {
    const equipamento = await this.prisma.equipamento.findFirst({
      where: { OR: [{ codigoBarras: codigo }, { patrimonio: codigo }] },
    });
    if (!equipamento) {
      throw new NotFoundException(`Equipamento não cadastrado para o código "${codigo}"`);
    }

    let item = await this.prisma.inventarioItem.findFirst({
      where: { inventarioId, equipamentoId: equipamento.id },
    });

    if (!item) {
      // Encontrado fisicamente mas não estava na lista esperada daquele local
      item = await this.prisma.inventarioItem.create({
        data: {
          inventarioId,
          equipamentoId: equipamento.id,
          conferido: true,
          divergencia: 'local_errado',
          lidoEm: new Date(),
        },
      });
    } else {
      item = await this.prisma.inventarioItem.update({
        where: { id: item.id },
        data: { conferido: true, lidoEm: new Date(), divergencia: null },
      });
    }

    await this.historico.registrar({
      equipamentoId: equipamento.id,
      tipoMovimento: 'inventario',
      descricao: 'Conferido em inventário via leitura de código de barras',
    });

    return { item, equipamento };
  }

  async finalizar(id: number) {
    // Tudo que ficou sem leitura entra automaticamente como divergência "não localizado"
    await this.prisma.inventarioItem.updateMany({
      where: { inventarioId: id, conferido: false },
      data: { divergencia: 'nao_localizado' },
    });
    return this.prisma.inventario.update({
      where: { id },
      data: { finalizadoEm: new Date() },
    });
  }
}
