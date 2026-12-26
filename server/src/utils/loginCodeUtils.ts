import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

import AppError from './AppError';
import { sendLoginCodeEmail } from './emailUtils';
import { prisma } from '../lib/prisma';

const CODE_EXPIRY_MINUTES = 10;
const MAX_CODE_ATTEMPTS = 5;

const hashCode = (email: string, code: string) =>
  createHmac('sha256', process.env.JWT_SECRET as string)
    .update(`loginCode:${email}:${code}`)
    .digest('hex');

const createExpiredCodeError = () =>
  new AppError('This code no longer works. Please ask for a new one', 400);

export const createLoginCode = async (email: string) => {
  const code = randomInt(1_000_000).toString().padStart(6, '0');

  const { id } = await prisma.loginCode.create({
    data: {
      email,
      codeHash: hashCode(email, code),
      expiresAt: new Date(Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000),
    },
  });

  await sendLoginCodeEmail(email, code, CODE_EXPIRY_MINUTES);

  return id;
};

export const consumeLoginCode = async (loginCodeId: string, code: string) => {
  const usableCode = {
    id: loginCodeId,
    attempts: { lt: MAX_CODE_ATTEMPTS },
    expiresAt: { gt: new Date() },
  };

  const countedAttempt = await prisma.loginCode.updateMany({
    where: usableCode,
    data: { attempts: { increment: 1 } },
  });

  if (countedAttempt.count === 0) throw createExpiredCodeError();

  const loginCode = await prisma.loginCode.findUnique({
    where: { id: loginCodeId },
  });

  if (!loginCode) throw createExpiredCodeError();

  const { email, codeHash } = loginCode;
  const isCorrect = timingSafeEqual(
    Buffer.from(hashCode(email, code)),
    Buffer.from(codeHash),
  );

  if (!isCorrect)
    throw new AppError(
      'That code is not right. Please check the newest email from us',
      400,
    );

  const usedCode = await prisma.loginCode.deleteMany({
    where: { id: loginCodeId },
  });

  if (usedCode.count === 0) throw createExpiredCodeError();

  return email;
};

export const findUserByEmail = async (email: string) => {
  const [user] = await prisma.$queryRaw<{ id: string; isActive: boolean }[]>`
    SELECT "id", "isActive" FROM "User"
    WHERE lower("email") = ${email}
    ORDER BY ("email" = ${email}) DESC, "createdAt" ASC
    LIMIT 1
  `;

  return user;
};
