import { PrismaClient } from '../generated/prisma/client.ts';
import { PrismaPg } from '@prisma/adapter-pg';
import { configuracaoBanco } from './ambiente.js';

let prisma;

export function getPrisma() {
  if (!prisma) {
    const adapter = new PrismaPg(configuracaoBanco());
    prisma = new PrismaClient({ adapter, log: [] });
  }

  return prisma;
}
