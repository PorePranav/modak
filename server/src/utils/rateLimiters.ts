import type { NextFunction, Request, Response } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

import AppError from './AppError';
import { PrismaRateLimitStore } from '../lib/rateLimitStore';

const MINUTE_MS = 60 * 1000;

const getIpKey = (req: Request) => ipKeyGenerator(req.ip ?? '');

const getUserKey = (req: Request) => req.user!.id;

const sendTooManyRequests =
  (message: string) => (req: Request, res: Response, next: NextFunction) =>
    next(new AppError(message, 429));

type SharedLimiterOptions = {
  name: string;
  minutes: number;
  limit: number;
  message: string;
  keyGenerator: (req: Request) => string;
};

const createSharedLimiter = ({
  name,
  minutes,
  limit,
  message,
  keyGenerator,
}: SharedLimiterOptions) =>
  rateLimit({
    windowMs: minutes * MINUTE_MS,
    limit,
    keyGenerator,
    store: new PrismaRateLimitStore(name),
    passOnStoreError: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: sendTooManyRequests(message),
  });

export const apiLimiter = rateLimit({
  windowMs: MINUTE_MS,
  limit: 300,
  keyGenerator: getIpKey,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: sendTooManyRequests(
    'Too many requests. Please wait a minute and try again',
  ),
});

export const loginCodeLimiter = createSharedLimiter({
  name: 'loginCode',
  minutes: 15,
  limit: 5,
  message: 'Too many codes requested. Please try again in 15 minutes',
  keyGenerator: (req) => `${getIpKey(req)}:${req.body.email}`,
});

export const loginCodeEmailLimiter = createSharedLimiter({
  name: 'loginCodeEmail',
  minutes: 24 * 60,
  limit: 20,
  message: 'Too many codes requested for this email. Please try again tomorrow',
  keyGenerator: (req) => req.body.email,
});

export const loginCodeIpLimiter = createSharedLimiter({
  name: 'loginCodeIp',
  minutes: 15,
  limit: 30,
  message: 'Too many codes requested. Please try again in 15 minutes',
  keyGenerator: getIpKey,
});

export const loginIpLimiter = createSharedLimiter({
  name: 'loginIp',
  minutes: 15,
  limit: 100,
  message: 'Too many login attempts. Please try again in 15 minutes',
  keyGenerator: getIpKey,
});

export const addressLimiter = createSharedLimiter({
  name: 'address',
  minutes: 60,
  limit: 30,
  message: 'Too many address changes. Please try again later',
  keyGenerator: getUserKey,
});

export const locationIpLimiter = createSharedLimiter({
  name: 'locationIp',
  minutes: 15,
  limit: 60,
  message: 'Too many tries. Please try again in 15 minutes',
  keyGenerator: getIpKey,
});

export const locationLimiter = createSharedLimiter({
  name: 'location',
  minutes: 60,
  limit: 10,
  message: 'Too many changes. Please try again later or call the shop',
  keyGenerator: (req) => String(req.params.code),
});

export const createOrderLimiter = createSharedLimiter({
  name: 'createOrder',
  minutes: 15,
  limit: 20,
  message: 'Too many payment attempts. Please try again in 15 minutes',
  keyGenerator: getUserKey,
});
