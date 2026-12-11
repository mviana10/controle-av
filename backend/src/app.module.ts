import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { PrismaModule } from './prisma/prisma.module';
import { EquipamentosModule } from './equipamentos/equipamentos.module';
import { CategoriasModule } from './categorias/categorias.module';
import { ProgramacoesModule } from './programacoes/programacoes.module';
import { MovimentacoesModule } from './movimentacoes/movimentacoes.module';
import { AvariasModule } from './avarias/avarias.module';
import { ManutencoesModule } from './manutencoes/manutencoes.module';
import { InventariosModule } from './inventarios/inventarios.module';
import { HistoricoModule } from './historico/historico.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AuthModule } from './auth/auth.module';
import { AuthGuard } from './auth/auth.guard';
import { RelatoriosModule } from './relatorios/relatorios.module';
import { TiposProgramacaoModule } from './tipos-programacao/tipos-programacao.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    PrismaModule,
    EquipamentosModule,
    CategoriasModule,
    ProgramacoesModule,
    MovimentacoesModule,
    AvariasModule,
    ManutencoesModule,
    InventariosModule,
    HistoricoModule,
    UsuariosModule,
    AuthModule,
    RelatoriosModule,
    TiposProgramacaoModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
