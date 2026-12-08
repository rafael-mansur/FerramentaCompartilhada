BEGIN;
-- Preserva IDs, anúncios e reservas. Contas antigas sem senha não podem entrar.
UPDATE "Usuario" SET email = lower(trim(email));
ALTER TABLE "Usuario" ADD COLUMN "telefone" TEXT, ADD COLUMN "senhaHash" TEXT;
CREATE TABLE "Sessao" (
    "tokenHash" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" INTEGER NOT NULL,
    "expiraEm" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Sessao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Sessao_usuarioId_idx" ON "Sessao"("usuarioId");
CREATE INDEX "Sessao_expiraEm_idx" ON "Sessao"("expiraEm");
COMMIT;
