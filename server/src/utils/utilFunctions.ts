import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import type { ZodType } from 'zod';

import AppError from './AppError';
import catchAsync from './catchAsync';
import { Coordinates, OsrmResponse } from '../types/customTypes';
import Razorpay from 'razorpay';

const STORE_LOCATION = {
  latitude: 18.4828333,
  longitude: 73.8275556,
} as const;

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

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`OSRM API Error: ${response.status}`);
  }

  const data = (await response.json()) as OsrmResponse;

  if (data.code !== 'Ok' || !data.routes?.length)
    throw new Error('No driving data found');

  return data.routes[0].distance / 1000;
};

export const calculateDeliveryRate = (deliveryDistance: number) => {
  if (deliveryDistance <= 2) return 50;
  if (deliveryDistance <= 5) return 65;
  if (deliveryDistance <= 7) return 90;
  if (deliveryDistance <= 10) return 120;
  if (deliveryDistance <= 15) return 160;
  return Math.ceil(deliveryDistance) * 10;
};

export const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_SECRET_KEY,
  });
};
