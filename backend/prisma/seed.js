import { getPrisma } from '../src/lib/prisma.js';
import { criarSenhaHash } from '../src/lib/senhas.js';

const prisma = getPrisma();

try {
  const senha = process.env.SEED_TEST_PASSWORD;
  if (!senha || senha.length < 8 || senha.length > 100) throw new Error('Configure SEED_TEST_PASSWORD com 8 a 100 caracteres no backend/.env.');
  const senhaHash = await criarSenhaHash(senha);
  await prisma.$transaction(async (tx) => {
    for (const usuario of [
      { nome: 'Ana Teste', email: 'ana@example.test', telefone: '11900000001', bairro: 'Bairro Exemplo' },
      { nome: 'Bruno Teste', email: 'bruno@example.test', telefone: '11900000002', bairro: 'Bairro Modelo' },
    ]) {
      const existente = await tx.usuario.findUnique({ where: { email: usuario.email } });
      if (!existente) await tx.usuario.create({ data: { ...usuario, senhaHash } });
      else if (!existente.senhaHash) await tx.usuario.update({ where: { id: existente.id }, data: {
        senhaHash, telefone: existente.telefone || usuario.telefone,
        ...(existente.nome.endsWith(' Demo') ? { nome: usuario.nome } : {}),
      } });
    }
    if (process.argv.includes('--usuarios')) return;

    for (const nome of ['Ferramentas Elétricas', 'Jardinagem', 'Construção', 'Limpeza']) {
      await tx.categoria.upsert({ where: { nome }, update: {}, create: { nome } });
    }

    const ana = await tx.usuario.findUniqueOrThrow({ where: { email: 'ana@example.test' } });
    const bruno = await tx.usuario.findUniqueOrThrow({ where: { email: 'bruno@example.test' } });
    const eletricas = await tx.categoria.findUniqueOrThrow({ where: { nome: 'Ferramentas Elétricas' } });
    const construcao = await tx.categoria.findUniqueOrThrow({ where: { nome: 'Construção' } });
    const jardim = await tx.categoria.findUniqueOrThrow({ where: { nome: 'Jardinagem' } });
    for (const item of [
      { titulo: 'Furadeira de impacto', descricao: 'Ideal para pequenos reparos. Acompanha conjunto ilustrativo de brocas.', proprietarioId: ana.id, categoriaId: eletricas.id, modalidade: 'ALUGUEL', precoDiaria: '15.00', imagemUrl: '/imagens/furadeira.svg' },
      { titulo: 'Escada dobrável', descricao: 'Escada para tarefas domésticas. Empréstimo gratuito, com devolução na mesma data.', proprietarioId: ana.id, categoriaId: construcao.id, modalidade: 'EMPRESTIMO', precoDiaria: null, imagemUrl: '/imagens/escada.svg' },
      { titulo: 'Kit de jardinagem', descricao: 'Pá e garfo de jardim para cuidar de vasos e canteiros.', proprietarioId: bruno.id, categoriaId: jardim.id, modalidade: 'ALUGUEL', precoDiaria: '10.00', imagemUrl: '/imagens/jardinagem.svg' },
    ]) {
      const existente = await tx.ferramenta.findFirst({ where: { titulo: item.titulo, proprietarioId: item.proprietarioId } });
      if (!existente) await tx.ferramenta.create({ data: {
        ...item, cep: '00000000', logradouro: 'Rua Fictícia', numero: '100',
        bairro: item.proprietarioId === ana.id ? 'Bairro Exemplo' : 'Bairro Modelo',
        cidade: 'Cidade de Demonstração', uf: 'SC',
      } });
    }
  });

  console.log(process.argv.includes('--usuarios')
    ? 'Duas contas de teste completas garantidas. Senhas existentes, anúncios e reservas foram preservados.'
    : 'Seed concluído: duas contas de teste completas, quatro categorias e três anúncios fictícios garantidos. Senhas já definidas foram preservadas.');
} catch {
  console.error('Não foi possível executar o seed. Verifique o banco, a configuração e as migrações.');
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
