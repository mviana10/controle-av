import { Module } from '@nestjs/common';
import { ProgramacoesService } from './programacoes.service';
import { ProgramacoesController } from './programacoes.controller';

@Module({
  controllers: [ProgramacoesController],
  providers: [ProgramacoesService],
  exports: [ProgramacoesService],
})
export class ProgramacoesModule {}
