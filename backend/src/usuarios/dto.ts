import { IsIn, IsString, MinLength } from 'class-validator';

export class CriarUsuarioDto {
  @IsString()
  @MinLength(2)
  nome: string;

  @IsString()
  @MinLength(2)
  login: string;

  @IsString()
  @MinLength(6)
  senha: string;

  @IsIn(['administrador', 'tecnico', 'consulta'])
  perfil: 'administrador' | 'tecnico' | 'consulta' = 'tecnico';
}

export class AtualizarUsuarioDto {
  @IsString()
  @MinLength(2)
  nome: string;

  @IsString()
  @MinLength(2)
  login: string;

  @IsString()
  @MinLength(6)
  senha: string;

  @IsIn(['administrador', 'tecnico', 'consulta'])
  perfil: 'administrador' | 'tecnico' | 'consulta';
}
