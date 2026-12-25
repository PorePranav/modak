import { createInterface } from 'node:readline/promises';

import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import z from 'zod';

import {
  PrismaClient,
  ProductCategory,
  UserRole,
} from '../src/generated/prisma/client';
import { products, removedProductIds } from './products';

dotenv.config({ path: '.env.local', quiet: true });

const adminSchema = z.object({
  ADMIN_NAME: z.string().trim().min(2).max(50),
  ADMIN_EMAIL: z.email(),
  ADMIN_PASSWORD: z.string().min(8).max(20),
});

const readAdmin = () => {
  const result = adminSchema.safeParse(process.env);

  if (!result.success)
    throw new Error(
      `Admin details in .env.local are missing or invalid:\n${z.prettifyError(result.error)}`,
    );

  return {
    name: result.data.ADMIN_NAME,
    email: result.data.ADMIN_EMAIL,
    password: result.data.ADMIN_PASSWORD,
  };
};

const readDatabaseUrl = (name: 'DATABASE_URL' | 'DATABASE_URL_PROD') => {
  const url = process.env[name];

  if (!url) throw new Error(`${name} is not set`);

  return url;
};

// Neon serves the same database on a pooled and a direct host.
const describeDatabase = (url: string) => {
  const { hostname, pathname } = new URL(url);

  return `${hostname.replace('-pooler.', '.')}${pathname}`;
};

const confirmProduction = async (database: string) => {
  if (!process.stdin.isTTY)
    throw new Error('Seeding production needs an interactive terminal');

  const prompt = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const answer = await prompt.question(
    `You are about to seed PRODUCTION (${database}).\nType "seed production" to continue: `,
  );
  prompt.close();

  if (answer.trim() !== 'seed production')
    throw new Error('Cancelled, nothing was changed');
};

const selectDatabaseUrl = async (isProduction: boolean) => {
  if (isProduction) {
    const url = readDatabaseUrl('DATABASE_URL_PROD');
    await confirmProduction(describeDatabase(url));

    return url;
  }

  const url = readDatabaseUrl('DATABASE_URL');
  const productionUrl = process.env.DATABASE_URL_PROD;
  const pointsToProduction =
    productionUrl && describeDatabase(url) === describeDatabase(productionUrl);

  if (process.env.NODE_ENV === 'production' || pointsToProduction)
    throw new Error(
      'This looks like production. Use "npm run db:seed:prod" if you mean it',
    );

  return url;
};

const seedAdmin = async (
  prisma: PrismaClient,
  admin: ReturnType<typeof readAdmin>,
) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: admin.email },
  });

  if (existingUser?.role === UserRole.ADMIN) {
    console.log(`Admin ${admin.email} already exists, left unchanged`);
    return;
  }

  const password = await bcrypt.hash(admin.password, 12);

  // Signup does not verify emails, so promoting an existing customer also
  // resets the password. Otherwise whoever registered the email gets admin.
  await prisma.user.upsert({
    where: { email: admin.email },
    update: { role: UserRole.ADMIN, password, passwordChangedAt: new Date() },
    create: {
      name: admin.name,
      email: admin.email,
      password,
      role: UserRole.ADMIN,
      cart: { create: {} },
    },
  });

  console.log(
    existingUser
      ? `Existing user ${admin.email} is now an admin, with ADMIN_PASSWORD as the password`
      : `Admin ${admin.email} created`,
  );
};

const updateOldModak = async (prisma: PrismaClient) => {
  const modak = products.find(({ id }) => id === 'modak')!;
  const { id, name, marathiName, description, category, minLeadDays } = modak;

  const updatedModak = await prisma.product.updateMany({
    where: { id, name: 'Modak', marathiName: null },
    data: { name, marathiName, description, category, minLeadDays },
  });

  if (updatedModak.count === 0) return;

  await prisma.storeSettings.updateMany({
    where: { minLeadDays: 3 },
    data: { minLeadDays: 0 },
  });

  console.log(
    `Modak is now ${name}, and only modaks need ${minLeadDays} days of notice`,
  );
};

const updateOldCategories = async (prisma: PrismaClient) => {
  const faralCount = await prisma.product.count({
    where: { category: ProductCategory.FARAL },
  });

  if (faralCount > 0) return;

  let movedCount = 0;

  for (const { id, category } of products) {
    const { count } = await prisma.product.updateMany({
      where: { id, category: { not: category } },
      data: { category },
    });
    movedCount += count;
  }

  if (movedCount > 0)
    console.log(`${movedCount} products moved to their new category`);
};

const removeProducts = async (prisma: PrismaClient) => {
  const removedProducts = await prisma.product.findMany({
    where: { id: { in: removedProductIds } },
    include: {
      options: { include: { _count: { select: { orderItems: true } } } },
    },
  });

  for (const { id, name, options } of removedProducts) {
    const wasOrdered = options.some(({ _count }) => _count.orderItems > 0);

    if (wasOrdered) {
      await prisma.product.update({ where: { id }, data: { isActive: false } });
      console.log(`Product hidden, it has past orders: ${name}`);
      continue;
    }

    await prisma.$transaction([
      prisma.productOption.deleteMany({ where: { productId: id } }),
      prisma.product.delete({ where: { id } }),
    ]);
    console.log(`Product removed: ${name}`);
  }
};

const seedProducts = async (prisma: PrismaClient) => {
  await removeProducts(prisma);
  await updateOldModak(prisma);
  await updateOldCategories(prisma);

  for (const { options, ...product } of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {},
      create: product,
    });

    if (product.marathiName)
      await prisma.product.updateMany({
        where: { id: product.id, marathiName: null },
        data: { marathiName: product.marathiName },
      });

    if (product.imageUrl)
      await prisma.product.updateMany({
        where: { id: product.id, imageUrl: null },
        data: { imageUrl: product.imageUrl },
      });

    for (const { unit, amount, tallyName, ...option } of options) {
      const { id } = await prisma.productOption.upsert({
        where: {
          productId_unit_amount: { productId: product.id, unit, amount },
        },
        update: {},
        create: {
          ...option,
          unit,
          amount,
          tallyName,
          productId: product.id,
        },
      });

      if (tallyName)
        await prisma.productOption.updateMany({
          where: { id, tallyName: null },
          data: { tallyName },
        });
    }

    console.log(`Product ready: ${product.name}, ${options.length} sizes`);
  }
};

const main = async () => {
  const isProduction = process.argv.includes('--prod');
  const admin = readAdmin();
  const url = await selectDatabaseUrl(isProduction);

  console.log(`Seeding ${describeDatabase(url)}`);

  const prisma = new PrismaClient({ datasourceUrl: url });

  try {
    await seedAdmin(prisma, admin);
    await seedProducts(prisma);
  } finally {
    await prisma.$disconnect();
  }
};

main().catch((err: Error) => {
  console.error(`Seed failed: ${err.message}`);
  process.exitCode = 1;
});
