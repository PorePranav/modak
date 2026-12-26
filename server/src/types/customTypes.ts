import { JwtPayload } from 'jsonwebtoken';
import { UserRole } from '../generated/prisma/client';

export interface CustomJwtPayload extends JwtPayload {
  id: string;
  role: UserRole;
}

export type SafeUser = {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
};

export type PrismaError = {
  code?: string;
  meta?: {
    target?: string[];
  };
  name?: string;
};

export interface RazorpayPayment {
  id: string;
  order_id: string;
  amount: number | string;
  currency: string;
  status: string;
  created_at: number;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface OsrmResponse {
  code: string;
  routes?: {
    distance: number;
  }[];
}
