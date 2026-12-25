import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import { clearTokenCookie, createSendToken } from '../utils/authUtils';
import catchAsync from '../utils/catchAsync';
import { prisma } from '../lib/prisma';
import { UserRole } from '../generated/prisma/enums';

export const signupUser = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password, confirmPassword } = req.body;

    if (password != confirmPassword)
      return next(new AppError('Passwords do not match', 400));

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: UserRole.CUSTOMER,
        cart: { create: {} },
      },
    });

    const { password: _password, ...sanitizedUser } = newUser;

    createSendToken(sanitizedUser, 201, res);
  },
);

export const loginUser = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    const user = await prisma.user.findFirst({
      where: { email },
    });

    const doesPasswordMatch = user
      ? await bcrypt.compare(password, user.password)
      : false;

    if (!user || !doesPasswordMatch)
      return next(new AppError('Invalid credentials', 401));

    if (!user.isActive)
      return next(
        new AppError('This account is turned off. Please ask the owner', 403),
      );

    const { password: _password, ...sanitizedUser } = user;

    createSendToken(sanitizedUser, 200, res);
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

export const restrictTo = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user!.role))
      return next(
        new AppError('You do not have permissions to perform this action', 403),
      );

    next();
  };
};
