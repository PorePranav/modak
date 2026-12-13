import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { prisma } from '../lib/prisma';

export const createProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { name, description, price, imageUrl } = req.body;

    const newProduct = await prisma.product.create({
      data: {
        name,
        description,
        price,
        imageUrl: imageUrl || null,
      },
    });

    res.status(201).json({
      status: 'success',
      data: newProduct,
    });
  },
);

export const getAllProducts = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const allProducts = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      status: 'success',
      length: allProducts.length,
      data: allProducts,
    });
  },
);

export const getProductById = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const productId = req.params.productId as string;

    const fetchedProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!fetchedProduct)
      return next(new AppError(`No product with id ${productId} found`, 404));

    res.status(200).json({
      status: 'success',
      data: fetchedProduct,
    });
  },
);

export const updateProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const productId = req.params.productId as string;

    const fetchedProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!fetchedProduct)
      return next(new AppError(`No product with id ${productId} found`, 404));

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: req.body,
    });

    res.status(200).json({
      status: 'success',
      data: updatedProduct,
    });
  },
);
