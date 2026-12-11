import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsuariosService {
  constructor(private prisma: PrismaService) {}

  listar() {
    return this.prisma.usuario.findMany({
      orderBy: { nome: 'asc' },
      select: { id: true, nome: true, login: true, email: true, perfil: true, criadoEm: true },
    });
  }

  async criar(nome: string, login: string, senha: string, perfil: 'administrador' | 'tecnico' | 'consulta' = 'tecnico') {
    const loginNormalizado = login.trim().toLowerCase();
    const existente = await this.prisma.usuario.findUnique({ where: { login: loginNormalizado } });
    if (existente) throw new ConflictException('Já existe um usuário com este login');
    return this.prisma.usuario.create({
      data: { nome: nome.trim(), login: loginNormalizado, email: `${loginNormalizado}@sesc.local`, senhaHash: await bcrypt.hash(senha, 12), perfil },
      select: { id: true, nome: true, login: true, email: true, perfil: true, criadoEm: true },
    });
  }

  async atualizar(id: number, nome: string, login: string, senha: string, perfil: 'administrador' | 'tecnico' | 'consulta') {
    const usuario = await this.prisma.usuario.findUnique({ where: { id } });
    if (!usuario) throw new NotFoundException('Usuário não encontrado');
    const loginNormalizado = login.trim().toLowerCase();
    const outro = await this.prisma.usuario.findFirst({ where: { login: loginNormalizado, NOT: { id } } });
    if (outro) throw new ConflictException('Já existe um usuário com este login');
    return this.prisma.usuario.update({
      where: { id },
      data: { nome: nome.trim(), login: loginNormalizado, senhaHash: await bcrypt.hash(senha, 12), perfil },
      select: { id: true, nome: true, login: true, email: true, perfil: true, criadoEm: true },
    });
  }

  // Usado no login via Azure AD/SSO: garante que o usuário exista no banco local
  async garantirPorEmail(nome: string, email: string) {
    return this.prisma.usuario.upsert({
      where: { email },
      update: {},
      create: { nome, login: email.split('@')[0].trim().toLowerCase(), email },
    });
  }
}
