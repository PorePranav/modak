import cors from 'cors';
import cookieParser from 'cookie-parser';
import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { IS_PRODUCTION } from './config/env.config';
import globalErrorHandler from './controllers/error.controller';
import AppError from './utils/AppError';
import { apiLimiter } from './utils/rateLimiters';

import addressRouter from './routers/address.routes';
import adminRouter from './routers/admin.routes';
import authRouter from './routers/auth.routes';
import cartRouter from './routers/cartItems.routes';
import locationRouter from './routers/location.routes';
import orderRouter from './routers/order.routes';
import paymentRouter from './routers/payment.routes';
import productRouter from './routers/product.routes';
import riderRouter from './routers/rider.routes';
import storeRouter from './routers/store.routes';

const app = express();

if (IS_PRODUCTION) app.set('trust proxy', 1);

app.use(helmet());
const allowedOrigins = (
  process.env.CORS_ORIGINS || 'http://127.0.0.1:5500,http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(apiLimiter);

app.use(
  express.json({
    verify: (req, _res, buf) => {
      (req as Request).rawBody = buf;
    },
  }),
);
app.use(cookieParser());
app.use(morgan('dev'));

app.use('/api/v1/addresses', addressRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/cart', cartRouter);
app.use('/api/v1/locations', locationRouter);
app.use('/api/v1/orders', orderRouter);
app.use('/api/v1/payments', paymentRouter);
app.use('/api/v1/products', productRouter);
app.use('/api/v1/riders', riderRouter);
app.use('/api/v1/store', storeRouter);

app.all('/{*splat}', (req: Request, res: Response, next: NextFunction) => {
  return next(
    new AppError(`Cannot find ${req.originalUrl} on this server`, 404),
  );
});

app.use(globalErrorHandler);

export default app;
