
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async login(login: string, senha: string) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { login: login.trim().toLowerCase() },
    });

    if (
      !usuario?.senhaHash ||
      !(await bcrypt.compare(senha, usuario.senhaHash))
    ) {
      throw new UnauthorizedException('Login ou senha inválidos');
    }

    const payload = {
      sub: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil,
    };

    return {
      accessToken: await this.jwt.signAsync(payload),
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
      },
    };
  }
}
