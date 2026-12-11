import { IsIn, IsOptional, IsString } from 'class-validator';

export class CriarEquipamentoDto {
  @IsString() codigoBarras: string;
  @IsString() patrimonio: string;
  @IsString() descricao: string;
  @IsOptional() categoriaId?: number;
  @IsOptional() @IsString() marca?: string;
  @IsOptional() @IsString() modelo?: string;
  @IsOptional() @IsString() numeroSerie?: string;
  @IsOptional() @IsString() fotoUrl?: string;
  @IsOptional() @IsString() localizacao?: string;
  @IsOptional() @IsString() observacoes?: string;
}

export class AtualizarEquipamentoDto {
  @IsOptional() @IsString() descricao?: string;
  @IsOptional() categoriaId?: number;
  @IsOptional() @IsString() marca?: string;
  @IsOptional() @IsString() modelo?: string;
  @IsOptional() @IsString() numeroSerie?: string;
  @IsOptional() @IsString() fotoUrl?: string;
  @IsOptional()
  @IsIn(['disponivel', 'reservado', 'em_uso', 'em_manutencao', 'baixado'])
  status?: string;
  @IsOptional() @IsString() localizacao?: string;
  @IsOptional() @IsString() observacoes?: string;
}
