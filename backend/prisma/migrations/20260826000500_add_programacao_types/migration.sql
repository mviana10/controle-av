CREATE TABLE "tipos_programacao" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "tipos_programacao_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "tipos_programacao_nome_key" ON "tipos_programacao"("nome");

INSERT INTO "tipos_programacao" ("nome") VALUES ('Permanente'), ('Rotativa');

ALTER TABLE "programacoes" ALTER COLUMN "tipo" DROP DEFAULT;
ALTER TABLE "programacoes" ALTER COLUMN "tipo" TYPE TEXT USING "tipo"::text;
DROP TYPE "TipoProgramacao";
ALTER TABLE "programacoes" ALTER COLUMN "tipo" SET DEFAULT 'Rotativa';
UPDATE "programacoes" SET "tipo" = 'Permanente' WHERE "tipo" = 'permanente';
UPDATE "programacoes" SET "tipo" = 'Rotativa' WHERE "tipo" = 'rotativa';