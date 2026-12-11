ALTER TABLE "movimentacoes" ADD COLUMN "usuario_utilizacao_id" INTEGER;
ALTER TABLE "movimentacoes" ADD CONSTRAINT "movimentacoes_usuario_utilizacao_id_fkey" FOREIGN KEY ("usuario_utilizacao_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "movimentacoes_usuario_utilizacao_id_idx" ON "movimentacoes"("usuario_utilizacao_id");