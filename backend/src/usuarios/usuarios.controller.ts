import { Body, Controller, Get, Patch, Param, Post, Req, ForbiddenException } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { AtualizarUsuarioDto, CriarUsuarioDto } from './dto';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly service: UsuariosService) {}

  @Get()
  listar() {
    return this.service.listar();
  }

  @Post()
  criar(@Body() dto: CriarUsuarioDto, @Req() req: any) {
    if (req.user.perfil !== 'administrador') throw new ForbiddenException('Apenas administradores podem criar usuários');
    return this.service.criar(dto.nome, dto.login, dto.senha, dto.perfil || 'tecnico');
  }

  @Patch(':id')
  atualizar(@Param('id') id: string, @Body() dto: AtualizarUsuarioDto, @Req() req: any) {
    if (req.user.perfil !== 'administrador') throw new ForbiddenException('Apenas administradores podem editar usuários');
    return this.service.atualizar(Number(id), dto.nome, dto.login, dto.senha, dto.perfil);
  }
}
