import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { findUserByEmail } from '../utils/loginCodeUtils';
import { UserRole } from '../generated/prisma/enums';
import type { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import type {
  CreateOperatorInput,
  UpdateOperatorInput,
} from '../validators/staff.validations';

const operatorSelect = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

const checkEmailIsFree = async (email: string, operatorId?: string) => {
  const existingUser = await findUserByEmail(email);

  if (existingUser && existingUser.id !== operatorId)
    throw new AppError('Account with this email already exists', 409);
};

export const getOperators = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const operators = await prisma.user.findMany({
      where: { role: UserRole.OPERATOR },
      select: operatorSelect,
      orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
    });

    res.status(200).json({
      status: 'success',
      length: operators.length,
      data: operators,
    });
  },
);

export const createOperator = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { name, email } = req.body as CreateOperatorInput;

    await checkEmailIsFree(email);

    const operator = await prisma.user.create({
      data: {
        name,
        email,
        role: UserRole.OPERATOR,
      },
      select: operatorSelect,
    });

    res.status(201).json({
      status: 'success',
      data: operator,
    });
  },
);

export const updateOperator = catchAsync(
  async (
    req: Request<{ operatorId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { operatorId } = req.params;
    const newDetails = req.body as UpdateOperatorInput;

    const existingOperator = await prisma.user.findFirst({
      where: { id: operatorId, role: UserRole.OPERATOR },
      select: { email: true },
    });

    if (!existingOperator)
      return next(
        new AppError(`Operator with id ${operatorId} not found`, 404),
      );

    const { email, isActive } = newDetails;

    if (email) await checkEmailIsFree(email, operatorId);

    const isLoggedOut =
      isActive === false || (email && email !== existingOperator.email);

    const operator = await prisma.user.update({
      where: { id: operatorId },
      data: {
        ...newDetails,
        ...(isLoggedOut && { loggedOutAt: new Date() }),
      },
      select: operatorSelect,
    });

    res.status(200).json({
      status: 'success',
      data: operator,
    });
  },
);
