BEGIN;
CREATE TYPE "MotivoDenuncia" AS ENUM ('FERRAMENTA_NAO_DEVOLVIDA', 'ANUNCIO_DIVERGENTE', 'COBRANCA_INDEVIDA', 'COMPORTAMENTO_INADEQUADO', 'OUTRO');
CREATE TYPE "StatusDenuncia" AS ENUM ('ABERTA', 'EM_ANALISE', 'RESOLVIDA', 'IMPROCEDENTE');
CREATE TABLE "AvaliacaoUsuario" (
  "id" SERIAL PRIMARY KEY, "reservaId" INTEGER NOT NULL, "avaliadorId" INTEGER NOT NULL,
  "avaliadoId" INTEGER NOT NULL, "nota" INTEGER NOT NULL, "comentario" VARCHAR(500),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AvaliacaoUsuario_nota_check" CHECK ("nota" BETWEEN 1 AND 5),
  CONSTRAINT "AvaliacaoUsuario_participantes_check" CHECK ("avaliadorId" <> "avaliadoId"),
  CONSTRAINT "AvaliacaoUsuario_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AvaliacaoUsuario_avaliadorId_fkey" FOREIGN KEY ("avaliadorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AvaliacaoUsuario_avaliadoId_fkey" FOREIGN KEY ("avaliadoId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AvaliacaoUsuario_reservaId_avaliadorId_key" ON "AvaliacaoUsuario"("reservaId", "avaliadorId");
CREATE INDEX "AvaliacaoUsuario_avaliadoId_createdAt_idx" ON "AvaliacaoUsuario"("avaliadoId", "createdAt");
CREATE TABLE "AvaliacaoAnuncio" (
  "id" SERIAL PRIMARY KEY, "reservaId" INTEGER NOT NULL, "avaliadorId" INTEGER NOT NULL,
  "ferramentaId" INTEGER NOT NULL, "nota" INTEGER NOT NULL, "comentario" VARCHAR(500),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AvaliacaoAnuncio_nota_check" CHECK ("nota" BETWEEN 1 AND 5),
  CONSTRAINT "AvaliacaoAnuncio_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AvaliacaoAnuncio_avaliadorId_fkey" FOREIGN KEY ("avaliadorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AvaliacaoAnuncio_ferramentaId_fkey" FOREIGN KEY ("ferramentaId") REFERENCES "Ferramenta"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AvaliacaoAnuncio_reservaId_key" ON "AvaliacaoAnuncio"("reservaId");
CREATE INDEX "AvaliacaoAnuncio_ferramentaId_createdAt_idx" ON "AvaliacaoAnuncio"("ferramentaId", "createdAt");
CREATE TABLE "DenunciaUsuario" (
  "id" SERIAL PRIMARY KEY, "reservaId" INTEGER NOT NULL, "denuncianteId" INTEGER NOT NULL,
  "denunciadoId" INTEGER NOT NULL, "motivo" "MotivoDenuncia" NOT NULL,
  "descricao" VARCHAR(2000) NOT NULL, "status" "StatusDenuncia" NOT NULL DEFAULT 'ABERTA',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DenunciaUsuario_participantes_check" CHECK ("denuncianteId" <> "denunciadoId"),
  CONSTRAINT "DenunciaUsuario_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "DenunciaUsuario_denuncianteId_fkey" FOREIGN KEY ("denuncianteId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "DenunciaUsuario_denunciadoId_fkey" FOREIGN KEY ("denunciadoId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "DenunciaUsuario_reservaId_denuncianteId_key" ON "DenunciaUsuario"("reservaId", "denuncianteId");
CREATE INDEX "DenunciaUsuario_denunciadoId_status_idx" ON "DenunciaUsuario"("denunciadoId", "status");
CREATE INDEX "DenunciaUsuario_denuncianteId_createdAt_idx" ON "DenunciaUsuario"("denuncianteId", "createdAt");
COMMIT;
