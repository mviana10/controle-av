
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC_KEY } from './auth.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwt: JwtService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const token = request.headers.authorization?.replace(/^Bearer\s+/i, '');

    if (!token) {
      throw new UnauthorizedException('Login obrigatório');
    }

    try {
      request.user = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Sessão inválida ou expirada');
    }

    if (
      request.user.perfil === 'consulta' &&
      request.method !== 'GET'
    ) {
      throw new ForbiddenException(
        'Usuários de consulta possuem acesso somente para visualização',
      );
    }

    const rota = request.originalUrl || request.url;

    if (
      request.user.perfil === 'tecnico' &&
      rota.includes('/usuarios')
    ) {
      throw new ForbiddenException(
        'Esta operação exige perfil de administrador',
      );
    }

    return true;
  }
}
