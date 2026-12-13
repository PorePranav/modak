import { JwtPayload } from 'jsonwebtoken';
import { User } from '../generated/prisma/client';

export interface CustomJwtPayload extends JwtPayload {
  id: string;
}

export type SafeUser = Omit<User, 'password'>;

export type PrismaError = {
  code?: string;
  meta?: {
    target?: string[];
  };
  name?: string;
};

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
