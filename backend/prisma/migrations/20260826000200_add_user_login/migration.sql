ALTER TABLE "usuarios" ADD COLUMN "login" TEXT;
UPDATE "usuarios" SET "login" = split_part("email", '@', 1) WHERE "login" IS NULL;
ALTER TABLE "usuarios" ALTER COLUMN "login" SET NOT NULL;
CREATE UNIQUE INDEX "usuarios_login_key" ON "usuarios"("login");