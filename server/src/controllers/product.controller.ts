import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';

const productInclude = {
  options: { orderBy: { amount: 'asc' } },
} satisfies Prisma.ProductInclude;

const availableProductInclude = {
  options: { where: { isActive: true }, orderBy: { amount: 'asc' } },
} satisfies Prisma.ProductInclude;

const availableProductWhere = {
  isActive: true,
  options: { some: { isActive: true } },
} satisfies Prisma.ProductWhereInput;

export const createProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { name, description, imageUrl, gstRate, hsnCode, options } = req.body;

    const newProduct = await prisma.product.create({
      data: {
        name,
        description,
        imageUrl: imageUrl || null,
        gstRate,
        hsnCode,
        options: { create: options },
      },
      include: productInclude,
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
      where: availableProductWhere,
      orderBy: { createdAt: 'desc' },
      include: availableProductInclude,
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

    const fetchedProduct = await prisma.product.findFirst({
      where: { ...availableProductWhere, id: productId },
      include: availableProductInclude,
    });

    if (!fetchedProduct)
      return next(new AppError(`No product with id ${productId} found`, 404));

    res.status(200).json({
      status: 'success',
      data: fetchedProduct,
    });
  },
);

export const getAllProductsAdmin = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const allProducts = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: productInclude,
    });

    res.status(200).json({
      status: 'success',
      length: allProducts.length,
      data: allProducts,
    });
  },
);

export const getProductByIdAdmin = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const productId = req.params.productId as string;

    const fetchedProduct = await prisma.product.findUnique({
      where: { id: productId },
      include: productInclude,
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
      include: productInclude,
    });

    res.status(200).json({
      status: 'success',
      data: updatedProduct,
    });
  },
);

export const addProductOption = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const productId = req.params.productId as string;

    const fetchedProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!fetchedProduct)
      return next(new AppError(`No product with id ${productId} found`, 404));

    const newOption = await prisma.productOption.create({
      data: { ...req.body, productId },
    });

    res.status(201).json({
      status: 'success',
      data: newOption,
    });
  },
);

export const updateProductOption = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const productId = req.params.productId as string;
    const optionId = req.params.optionId as string;

    const fetchedOption = await prisma.productOption.findFirst({
      where: { id: optionId, productId },
    });

    if (!fetchedOption)
      return next(new AppError(`No option with id ${optionId} found`, 404));

    const updatedOption = await prisma.productOption.update({
      where: { id: optionId },
      data: req.body,
    });

    res.status(200).json({
      status: 'success',
      data: updatedOption,
    });
  },
);
