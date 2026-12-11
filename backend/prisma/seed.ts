
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const categorias = [
    'Microfones',
    'Mesas de Som',
    'Projetores',
    'Notebooks',
    'Câmeras',
    'Caixas de Som',
    'Monitores',
    'Iluminação',
    'Direct Box',
    'Cabos e Acessórios',
  ];

  for (const nome of categorias) {
    await prisma.categoria.upsert({
      where: { nome },
      update: {},
      create: { nome },
    });
  }

  const adminNome = process.env.ADMIN_NAME;
  const adminLogin = process.env.ADMIN_LOGIN;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  const operatorName = process.env.OPERATOR_NAME;
  const operatorLogin = process.env.OPERATOR_LOGIN;
  const operatorEmail = process.env.OPERATOR_EMAIL;
  const operatorPassword = process.env.OPERATOR_PASSWORD;

  if (
    !adminNome || !adminLogin || !adminEmail || !adminPassword ||
    !operatorName || !operatorLogin || !operatorEmail || !operatorPassword
  ) {
    throw new Error(
      'Configure as variáveis de ambiente dos usuários administrador e operador.'
    );
  }

  await prisma.usuario.upsert({
    where: { email: adminEmail },
    update: { perfil: 'administrador' },
    create: {
      nome: adminNome,
      login: adminLogin,
      email: adminEmail,
      perfil: 'administrador',
      senhaHash: await bcrypt.hash(adminPassword, 12),
    },
  });

  await prisma.usuario.upsert({
    where: { email: operatorEmail },
    update: { perfil: 'tecnico' },
    create: {
      nome: operatorName,
      login: operatorLogin,
      email: operatorEmail,
      perfil: 'tecnico',
      senhaHash: await bcrypt.hash(operatorPassword, 12),
    },
  });

  console.log('Seed concluído: categorias e usuários configurados.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
