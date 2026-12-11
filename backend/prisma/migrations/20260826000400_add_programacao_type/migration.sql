CREATE TYPE "TipoProgramacao" AS ENUM ('permanente', 'rotativa');
ALTER TABLE "programacoes" ADD COLUMN "tipo" "TipoProgramacao" NOT NULL DEFAULT 'rotativa';