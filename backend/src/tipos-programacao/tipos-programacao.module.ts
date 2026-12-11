import { Module } from '@nestjs/common';
import { TiposProgramacaoController } from './tipos-programacao.controller';
import { TiposProgramacaoService } from './tipos-programacao.service';

@Module({
  controllers: [TiposProgramacaoController],
  providers: [TiposProgramacaoService],
})
export class TiposProgramacaoModule {}