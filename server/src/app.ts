import cors from 'cors';
import cookieParser from 'cookie-parser';
import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import globalErrorHandler from './controllers/error.controller';
import AppError from './utils/AppError';

import addressRouter from './routers/address.routes';
import adminRouter from './routers/admin.routes';
import authRouter from './routers/auth.routes';
import cartRouter from './routers/cartItems.routes';
import paymentRouter from './routers/payment.routes';
import productRouter from './routers/product.routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: 'http://127.0.0.1:5500', credentials: true }));

app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

app.use('/api/v1/addresses', addressRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/cart', cartRouter);
app.use('/api/v1/payments', paymentRouter);
app.use('/api/v1/products', productRouter);

app.all('/{*splat}', (req: Request, res: Response, next: NextFunction) => {
  return next(
    new AppError(`Cannot find ${req.originalUrl} on this server`, 404),
  );
});

app.use(globalErrorHandler);

export default app;
