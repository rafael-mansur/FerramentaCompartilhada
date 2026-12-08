BEGIN;
CREATE TYPE "PapelUsuario" AS ENUM ('USUARIO','ADMIN');
CREATE TYPE "StatusConta" AS ENUM ('ATIVA','SUSPENSA_TEMPORARIA','SUSPENSA_PERMANENTE');
CREATE TYPE "TipoModeracao" AS ENUM ('ADVERTENCIA','SUSPENSAO_TEMPORARIA','SUSPENSAO_PERMANENTE','REATIVACAO','DENUNCIA_EM_ANALISE','DENUNCIA_RESOLVIDA','DENUNCIA_IMPROCEDENTE');
CREATE TYPE "TipoNotificacao" AS ENUM ('NOVA_SOLICITACAO','RESERVA_APROVADA','RESERVA_RECUSADA','RESERVA_CANCELADA','RESERVA_CONCLUIDA','AVALIACAO_USUARIO','AVALIACAO_ANUNCIO','DENUNCIA_RECEBIDA','DENUNCIA_ATUALIZADA','ADVERTENCIA','SUSPENSAO','REATIVACAO');
ALTER TABLE "Usuario" ADD COLUMN "papel" "PapelUsuario" NOT NULL DEFAULT 'USUARIO', ADD COLUMN "statusConta" "StatusConta" NOT NULL DEFAULT 'ATIVA', ADD COLUMN "suspensoAte" TIMESTAMP(3), ADD COLUMN "motivoSuspensao" VARCHAR(2000);
ALTER TABLE "DenunciaUsuario" ADD COLUMN "resolucaoMotivo" VARCHAR(2000), ADD COLUMN "resolvidaEm" TIMESTAMP(3), ADD COLUMN "resolvidaPorId" INTEGER;
ALTER TABLE "DenunciaUsuario" ADD CONSTRAINT "DenunciaUsuario_resolvidaPorId_fkey" FOREIGN KEY ("resolvidaPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE TABLE "AcaoModeracao" (
  "id" SERIAL PRIMARY KEY, "administradorId" INTEGER NOT NULL, "usuarioId" INTEGER NOT NULL,
  "denunciaId" INTEGER, "tipo" "TipoModeracao" NOT NULL, "motivo" VARCHAR(2000) NOT NULL,
  "suspensoAte" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AcaoModeracao_administradorId_fkey" FOREIGN KEY ("administradorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AcaoModeracao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AcaoModeracao_denunciaId_fkey" FOREIGN KEY ("denunciaId") REFERENCES "DenunciaUsuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "AcaoModeracao_usuarioId_createdAt_idx" ON "AcaoModeracao"("usuarioId","createdAt");
CREATE INDEX "AcaoModeracao_denunciaId_idx" ON "AcaoModeracao"("denunciaId");
CREATE TABLE "Notificacao" (
  "id" SERIAL PRIMARY KEY, "usuarioId" INTEGER NOT NULL, "tipo" "TipoNotificacao" NOT NULL,
  "titulo" VARCHAR(120) NOT NULL, "mensagem" VARCHAR(2400) NOT NULL,
  "reservaId" INTEGER, "denunciaId" INTEGER, "lidaEm" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Notificacao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Notificacao_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "Notificacao_denunciaId_fkey" FOREIGN KEY ("denunciaId") REFERENCES "DenunciaUsuario"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "Notificacao_usuarioId_lidaEm_createdAt_idx" ON "Notificacao"("usuarioId","lidaEm","createdAt");
CREATE INDEX "Notificacao_reservaId_idx" ON "Notificacao"("reservaId");
CREATE INDEX "Notificacao_denunciaId_idx" ON "Notificacao"("denunciaId");
COMMIT;
