import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import type { ZodType } from 'zod';

import { ROUTING_TIMEOUT_MS, STORE_LOCATION } from '../config/store.config';
import AppError from './AppError';
import catchAsync from './catchAsync';
import { Coordinates, OsrmResponse } from '../types/customTypes';
import Razorpay from 'razorpay';

type Schema = {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
};

const formatZodIssue = (
  issue: (typeof ZodError.prototype.issues)[0],
): string => {
  const field = issue.path.join('.') || 'Field';

  switch (issue.code) {
    case 'invalid_type':
      if ('input' in issue && issue.input === undefined) {
        return `${field} is required.`;
      }
      if ('expected' in issue) {
        return `${field} must be a ${(issue as any).expected}.`;
      }
      return `${field} is invalid.`;

    case 'too_small':
      if ('minimum' in issue) {
        if ('type' in issue && issue.type === 'number') {
          return `${field} must be at least ${(issue as any).minimum}.`;
        }

        if ('type' in issue && issue.type === 'string') {
          return `${field} must contain at least ${(issue as any).minimum} characters.`;
        }

        if ('type' in issue && issue.type === 'array') {
          return `${field} must contain at least ${(issue as any).minimum} item(s).`;
        }
      }
      return issue.message;

    case 'too_big':
      if ('maximum' in issue) {
        if ('type' in issue && issue.type === 'number') {
          return `${field} must not exceed ${(issue as any).maximum}.`;
        }

        if ('type' in issue && issue.type === 'string') {
          return `${field} must not exceed ${(issue as any).maximum} characters.`;
        }
      }
      return issue.message;

    case 'invalid_string':
      return `${field} is invalid.`;

    case 'invalid_value':
      return `${field} has an invalid value.`;

    default:
      return issue.message;
  }
};

export const parseQuery = <T extends ZodType>(schema: T, query: unknown) => {
  const result = schema.safeParse(query);

  if (!result.success)
    throw new AppError(
      result.error.issues.map((issue) => issue.message).join(', '),
      400,
    );

  return result.data;
};

export const validateRequest = (schema: Schema) => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schema.body) {
        req.body = schema.body.parse(req.body);
      }

      if (schema.query) {
        req.query = schema.query.parse(req.query) as typeof req.query;
      }

      if (schema.params) {
        req.params = schema.params.parse(req.params) as typeof req.params;
      }

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const formattedErrors = err.issues.map(formatZodIssue);

        return next(new AppError(formattedErrors.join(', '), 400));
      }

      return next(err);
    }
  });
};

export const calculateDeliveryDistance = async (
  userLocation: Coordinates,
): Promise<number> => {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${STORE_LOCATION.longitude},${STORE_LOCATION.latitude};` +
    `${userLocation.longitude},${userLocation.latitude}` +
    `?overview=false`;

  let data: OsrmResponse;

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(ROUTING_TIMEOUT_MS),
    });

    data = (await response.json()) as OsrmResponse;
  } catch (err) {
    console.error('Delivery distance lookup failed', err);

    throw new AppError(
      'We could not check the delivery distance. Please try again',
      503,
    );
  }

  if (data.code === 'NoRoute' || data.code === 'NoSegment')
    throw new AppError('We cannot reach this address by road', 400);

  if (data.code !== 'Ok' || !data.routes?.length)
    throw new AppError(
      'We could not check the delivery distance. Please try again',
      503,
    );

  return data.routes[0].distance / 1000;
};

export const toDateOnly = (date: Date) => date.toISOString().slice(0, 10);

export const isSunday = (date: Date) => date.getUTCDay() === 0;

export const formatTime = (time: string): string => {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours < 12 ? 'AM' : 'PM';

  return `${hours % 12 || 12}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''} ${suffix}`;
};

export const getTodayInIndia = (now = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);

const getTimeInIndia = (now: Date): string =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now);

export const getEarliestOrderDate = (
  minLeadDays: number,
  sameDayCutoff?: string,
  now = new Date(),
): Date => {
  const isTooLateForToday =
    minLeadDays === 0 && sameDayCutoff && getTimeInIndia(now) >= sameDayCutoff;
  const earliestDate = new Date(getTodayInIndia(now));
  earliestDate.setUTCDate(
    earliestDate.getUTCDate() + (isTooLateForToday ? 1 : minLeadDays),
  );

  return earliestDate;
};

export const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_SECRET_KEY,
  });
};
