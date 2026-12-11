import { Module } from '@nestjs/common';
import { AvariasService } from './avarias.service';
import { AvariasController } from './avarias.controller';

@Module({
  controllers: [AvariasController],
  providers: [AvariasService],
})
export class AvariasModule {}
