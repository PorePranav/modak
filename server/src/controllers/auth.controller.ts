import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import { clearTokenCookie, createSendToken } from '../utils/authUtils';
import catchAsync from '../utils/catchAsync';
import {
  consumeLoginCode,
  createLoginCode,
  findUserByEmail,
} from '../utils/loginCodeUtils';
import { prisma } from '../lib/prisma';
import { UserRole } from '../generated/prisma/enums';
import type {
  LoginCodeInput,
  LoginInput,
  UpdateMeInput,
} from '../validators/auth.validations';

export const sendLoginCode = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body as LoginCodeInput;

    const loginCodeId = await createLoginCode(email);

    res.status(201).json({
      status: 'success',
      data: { loginCodeId },
    });
  },
);

export const loginUser = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { loginCodeId, code } = req.body as LoginInput;

    const email = await consumeLoginCode(loginCodeId, code);
    const existingUser = await findUserByEmail(email);

    if (existingUser && !existingUser.isActive)
      return next(
        new AppError('This account is turned off. Please ask the owner', 403),
      );

    const user = await prisma.user.upsert({
      where: existingUser ? { id: existingUser.id } : { email },
      update: {},
      create: { email, role: UserRole.CUSTOMER, cart: { create: {} } },
      select: { id: true, name: true, email: true, role: true },
    });

    createSendToken(user, 200, res);
  },
);

export const logoutUser = (req: Request, res: Response) => {
  clearTokenCookie(res);

  res.status(204).send();
};

export const getMe = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const fetchedUser = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    res.status(200).json({
      status: 'success',
      data: fetchedUser,
    });
  },
);

export const updateMe = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { name } = req.body as UpdateMeInput;

    const updatedUser = await prisma.user.update({
      where: { id: req.user!.id },
      data: { name },
      select: { id: true, name: true, email: true, role: true },
    });

    res.status(200).json({
      status: 'success',
      data: updatedUser,
    });
  },
);

export const restrictTo = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user!.role))
      return next(
        new AppError('You do not have permissions to perform this action', 403),
      );

    next();
  };
};
