import { Module } from '@nestjs/common';
import { ManutencoesService } from './manutencoes.service';
import { ManutencoesController } from './manutencoes.controller';
import { HistoricoModule } from '../historico/historico.module';

@Module({
  imports: [HistoricoModule],
  controllers: [ManutencoesController],
  providers: [ManutencoesService],
})
export class ManutencoesModule {}
