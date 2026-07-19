import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../lib/password';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_USER_EMAIL;
  const adminName = process.env.ADMIN_USER_NAME;
  const adminPass = process.env.ADMIN_USER_PASS;

  if (!adminEmail || !adminName || !adminPass) {
    console.error('Missing admin credentials in environment variables:');
    console.error('  ADMIN_USER_EMAIL, ADMIN_USER_NAME, ADMIN_USER_PASS');
    process.exit(1);
  }

  const passwordHash = await hashPassword(adminPass);

  const admin = await prisma.adminStaff.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash,
      role: 'SUPER_ADMIN',
      active: true,
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: 'SUPER_ADMIN',
      active: true,
    },
  });

  console.log(`Admin user seeded: ${admin.email} (${admin.role})`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
