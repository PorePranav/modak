import { Request, Response, NextFunction, CookieOptions } from 'express';
import jwt from 'jsonwebtoken';

import { IS_PRODUCTION } from '../config/env.config';
import AppError from './AppError';
import catchAsync from './catchAsync';
import { UserRole } from '../generated/prisma/enums';
import { prisma } from '../lib/prisma';
import { CustomJwtPayload, SafeUser } from '../types/customTypes';

const signToken = (user: SafeUser) => {
  const { id, role } = user;

  const payload: CustomJwtPayload = { id, role };

  return jwt.sign(payload, process.env.JWT_SECRET as string, {
    expiresIn: (Number(process.env.JWT_EXPIRES_IN) || 90) * 24 * 60 * 60,
  });
};

const getCookieOptions = (): CookieOptions => {
  return {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: IS_PRODUCTION ? 'strict' : 'lax',
    path: '/',
  };
};

export const clearTokenCookie = (res: Response) => {
  res.clearCookie('jwt', getCookieOptions());
};

export const createSendToken = (
  user: SafeUser,
  statusCode: number,
  res: Response,
) => {
  const token = signToken(user);

  const cookieOptions: CookieOptions = {
    expires: new Date(
      Date.now() +
        (Number(process.env.JWT_COOKIE_EXPIRES_IN) || 90) * 24 * 60 * 60 * 1000,
    ),
    ...getCookieOptions(),
  };

  const {
    passwordResetToken: _passwordResetToken,
    passwordChangedAt: _passwordChangedAt,
    passwordResetTokenExpiresAt: _passwordResetTokenExpiresAt,
    ...userData
  } = user;

  res.cookie('jwt', token, cookieOptions).status(statusCode).json({
    status: 'success',
    data: userData,
  });
};

const checkStaffAccount = async ({ id, role, iat = 0 }: CustomJwtPayload) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { role: true, isActive: true, passwordChangedAt: true },
  });

  const isPasswordNewer =
    user?.passwordChangedAt &&
    Math.floor(user.passwordChangedAt.getTime() / 1000) > iat;

  if (!user?.isActive || user.role !== role || isPasswordNewer)
    throw new AppError('Please log in again', 401);
};

export const protectRoute = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.jwt;

    if (!token || token === null)
      return next(
        new AppError(
          'You are not logged in! Please log in to get access.',
          401,
        ),
      );

    const decodedUser = (await jwt.verify(
      token,
      process.env.JWT_SECRET as string,
    )) as CustomJwtPayload;

    if (decodedUser.role !== UserRole.CUSTOMER)
      await checkStaffAccount(decodedUser);

    req.user = decodedUser as CustomJwtPayload;

    next();
  },
);
