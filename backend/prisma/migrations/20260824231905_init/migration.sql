-- CreateEnum
CREATE TYPE "StatusEquipamento" AS ENUM ('disponivel', 'reservado', 'em_uso', 'em_manutencao', 'baixado');

-- CreateEnum
CREATE TYPE "StatusProgramacao" AS ENUM ('aberta', 'em_separacao', 'em_andamento', 'finalizada', 'cancelada');

-- CreateEnum
CREATE TYPE "CondicaoRetorno" AS ENUM ('ok', 'avariado', 'extraviado', 'manutencao');

-- CreateEnum
CREATE TYPE "TipoManutencao" AS ENUM ('preventiva', 'corretiva');

-- CreateEnum
CREATE TYPE "StatusManutencao" AS ENUM ('aberta', 'em_andamento', 'concluida');

-- CreateEnum
CREATE TYPE "TipoMovimentoHistorico" AS ENUM ('cadastro', 'saida', 'retorno', 'avaria', 'manutencao_aberta', 'manutencao_concluida', 'baixa', 'inventario', 'edicao');

-- CreateEnum
CREATE TYPE "PerfilUsuario" AS ENUM ('administrador', 'tecnico', 'consulta');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "perfil" "PerfilUsuario" NOT NULL DEFAULT 'tecnico',
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categorias" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipamentos" (
    "id" SERIAL NOT NULL,
    "codigo_barras" TEXT NOT NULL,
    "patrimonio" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "categoria_id" INTEGER,
    "marca" TEXT,
    "modelo" TEXT,
    "numero_serie" TEXT,
    "foto_url" TEXT,
    "status" "StatusEquipamento" NOT NULL DEFAULT 'disponivel',
    "localizacao" TEXT,
    "observacoes" TEXT,
    "data_aquisicao" TIMESTAMP(3),
    "valor_aquisicao" DECIMAL(12,2),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "equipamentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "programacoes" (
    "id" SERIAL NOT NULL,
    "numero" TEXT NOT NULL,
    "nome_evento" TEXT NOT NULL,
    "data_evento" TIMESTAMP(3) NOT NULL,
    "local" TEXT,
    "solicitante" TEXT,
    "responsavel_tecnico_id" INTEGER,
    "status" "StatusProgramacao" NOT NULL DEFAULT 'aberta',
    "observacoes" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "programacoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "movimentacoes" (
    "id" SERIAL NOT NULL,
    "programacao_id" INTEGER NOT NULL,
    "equipamento_id" INTEGER NOT NULL,
    "data_saida" TIMESTAMP(3),
    "operador_saida_id" INTEGER,
    "checklist_saida" JSONB,
    "data_retorno" TIMESTAMP(3),
    "operador_retorno_id" INTEGER,
    "condicao_retorno" "CondicaoRetorno",
    "checklist_retorno" JSONB,
    "observacao" TEXT,

    CONSTRAINT "movimentacoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "avarias" (
    "id" SERIAL NOT NULL,
    "equipamento_id" INTEGER NOT NULL,
    "movimentacao_id" INTEGER,
    "descricao" TEXT NOT NULL,
    "registrado_por_id" INTEGER,
    "registrado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "avarias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "manutencoes" (
    "id" SERIAL NOT NULL,
    "equipamento_id" INTEGER NOT NULL,
    "avaria_id" INTEGER,
    "tipo" "TipoManutencao" NOT NULL,
    "problema" TEXT,
    "diagnostico" TEXT,
    "solucao" TEXT,
    "responsavel_id" INTEGER,
    "status" "StatusManutencao" NOT NULL DEFAULT 'aberta',
    "data_abertura" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_conclusao" TIMESTAMP(3),
    "proxima_preventiva" TIMESTAMP(3),
    "custo" DECIMAL(12,2),

    CONSTRAINT "manutencoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventarios" (
    "id" SERIAL NOT NULL,
    "local" TEXT,
    "iniciado_por_id" INTEGER,
    "iniciado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finalizado_em" TIMESTAMP(3),

    CONSTRAINT "inventarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventario_itens" (
    "id" SERIAL NOT NULL,
    "inventario_id" INTEGER NOT NULL,
    "equipamento_id" INTEGER NOT NULL,
    "conferido" BOOLEAN NOT NULL DEFAULT false,
    "divergencia" TEXT,
    "lido_em" TIMESTAMP(3),

    CONSTRAINT "inventario_itens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historico" (
    "id" SERIAL NOT NULL,
    "equipamento_id" INTEGER NOT NULL,
    "programacao_id" INTEGER,
    "tipo_movimento" "TipoMovimentoHistorico" NOT NULL,
    "usuario_id" INTEGER,
    "descricao" TEXT,
    "data_hora" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "historico_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_nome_key" ON "categorias"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "equipamentos_codigo_barras_key" ON "equipamentos"("codigo_barras");

-- CreateIndex
CREATE UNIQUE INDEX "equipamentos_patrimonio_key" ON "equipamentos"("patrimonio");

-- CreateIndex
CREATE INDEX "equipamentos_codigo_barras_idx" ON "equipamentos"("codigo_barras");

-- CreateIndex
CREATE INDEX "equipamentos_patrimonio_idx" ON "equipamentos"("patrimonio");

-- CreateIndex
CREATE INDEX "equipamentos_status_idx" ON "equipamentos"("status");

-- CreateIndex
CREATE UNIQUE INDEX "programacoes_numero_key" ON "programacoes"("numero");

-- CreateIndex
CREATE INDEX "movimentacoes_equipamento_id_idx" ON "movimentacoes"("equipamento_id");

-- CreateIndex
CREATE INDEX "movimentacoes_programacao_id_idx" ON "movimentacoes"("programacao_id");

-- CreateIndex
CREATE INDEX "historico_equipamento_id_idx" ON "historico"("equipamento_id");

-- CreateIndex
CREATE INDEX "historico_data_hora_idx" ON "historico"("data_hora");

-- AddForeignKey
ALTER TABLE "equipamentos" ADD CONSTRAINT "equipamentos_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programacoes" ADD CONSTRAINT "programacoes_responsavel_tecnico_id_fkey" FOREIGN KEY ("responsavel_tecnico_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movimentacoes" ADD CONSTRAINT "movimentacoes_programacao_id_fkey" FOREIGN KEY ("programacao_id") REFERENCES "programacoes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movimentacoes" ADD CONSTRAINT "movimentacoes_equipamento_id_fkey" FOREIGN KEY ("equipamento_id") REFERENCES "equipamentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movimentacoes" ADD CONSTRAINT "movimentacoes_operador_saida_id_fkey" FOREIGN KEY ("operador_saida_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movimentacoes" ADD CONSTRAINT "movimentacoes_operador_retorno_id_fkey" FOREIGN KEY ("operador_retorno_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avarias" ADD CONSTRAINT "avarias_equipamento_id_fkey" FOREIGN KEY ("equipamento_id") REFERENCES "equipamentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avarias" ADD CONSTRAINT "avarias_movimentacao_id_fkey" FOREIGN KEY ("movimentacao_id") REFERENCES "movimentacoes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avarias" ADD CONSTRAINT "avarias_registrado_por_id_fkey" FOREIGN KEY ("registrado_por_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manutencoes" ADD CONSTRAINT "manutencoes_equipamento_id_fkey" FOREIGN KEY ("equipamento_id") REFERENCES "equipamentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manutencoes" ADD CONSTRAINT "manutencoes_avaria_id_fkey" FOREIGN KEY ("avaria_id") REFERENCES "avarias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manutencoes" ADD CONSTRAINT "manutencoes_responsavel_id_fkey" FOREIGN KEY ("responsavel_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventarios" ADD CONSTRAINT "inventarios_iniciado_por_id_fkey" FOREIGN KEY ("iniciado_por_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventario_itens" ADD CONSTRAINT "inventario_itens_inventario_id_fkey" FOREIGN KEY ("inventario_id") REFERENCES "inventarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventario_itens" ADD CONSTRAINT "inventario_itens_equipamento_id_fkey" FOREIGN KEY ("equipamento_id") REFERENCES "equipamentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historico" ADD CONSTRAINT "historico_equipamento_id_fkey" FOREIGN KEY ("equipamento_id") REFERENCES "equipamentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historico" ADD CONSTRAINT "historico_programacao_id_fkey" FOREIGN KEY ("programacao_id") REFERENCES "programacoes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historico" ADD CONSTRAINT "historico_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
