import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TiposProgramacaoService {
  constructor(private prisma: PrismaService) {}

  listar() {
    return this.prisma.tipoProgramacao.findMany({ orderBy: { nome: 'asc' } });
  }

  async criar(nome: string) {
    const nomeNormalizado = this.normalizar(nome);
    try {
      return await this.prisma.tipoProgramacao.create({ data: { nome: nomeNormalizado } });
    } catch (error: any) {
      if (error.code === 'P2002') throw new ConflictException('Este tipo de programação já existe');
      throw error;
    }
  }

  async atualizar(id: number, nome: string) {
    const nomeNormalizado = this.normalizar(nome);
    const tipo = await this.prisma.tipoProgramacao.findUnique({ where: { id } });
    if (!tipo) throw new NotFoundException('Tipo de programação não encontrado');
    try {
      const atualizado = await this.prisma.tipoProgramacao.update({ where: { id }, data: { nome: nomeNormalizado } });
      await this.prisma.programacao.updateMany({ where: { tipo: tipo.nome }, data: { tipo: nomeNormalizado } });
      return atualizado;
    } catch (error: any) {
      if (error.code === 'P2002') throw new ConflictException('Este tipo de programação já existe');
      throw error;
    }
  }

  private normalizar(nome: string) {
    const valor = nome?.trim();
    if (!valor) throw new BadRequestException('Informe o nome do tipo de programação');
    return valor;
  }
}