import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { parseQuery } from '../utils/utilFunctions';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import {
  listProductsAdminQuerySchema,
  listProductsQuerySchema,
} from '../validators/product.validations';
import type {
  ListProductsAdminInput,
  ListProductsInput,
} from '../validators/product.validations';

const productInclude = {
  options: { orderBy: { amount: 'asc' } },
} satisfies Prisma.ProductInclude;

const availableProductInclude = {
  options: {
    where: { isActive: true },
    orderBy: { amount: 'asc' },
    omit: { tallyName: true },
  },
} satisfies Prisma.ProductInclude;

const availableProductWhere = {
  isActive: true,
  options: { some: { isActive: true } },
} satisfies Prisma.ProductWhereInput;

const adminShowFilters: Record<
  NonNullable<ListProductsAdminInput['show']>,
  Prisma.ProductWhereInput
> = {
  ON_WEBSITE: availableProductWhere,
  NOT_ON_WEBSITE: { NOT: availableProductWhere },
};

const getSearchFilter = (
  search: string,
  isAdmin: boolean,
): Prisma.ProductWhereInput => ({
  AND: search
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const matchesWord = { contains: word, mode: 'insensitive' } as const;

      return {
        OR: [
          { name: matchesWord },
          { marathiName: matchesWord },
          { description: matchesWord },
          isAdmin
            ? {
                options: {
                  some: {
                    OR: [{ label: matchesWord }, { tallyName: matchesWord }],
                  },
                },
              }
            : { options: { some: { isActive: true, label: matchesWord } } },
        ],
      };
    }),
});

const listProducts = async (
  where: Prisma.ProductWhereInput,
  { page, limit, search, category }: ListProductsInput,
  include: Prisma.ProductInclude,
  isAdmin = false,
) => {
  const filter = {
    AND: [
      where,
      getSearchFilter(search, isAdmin),
      category ? { category } : {},
    ],
  };

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where: filter,
      include,
      orderBy: [{ category: 'asc' }, { name: 'asc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where: filter }),
  ]);

  return { products, total, page, limit };
};

export const createProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { imageUrl, options, ...product } = req.body;

    const newProduct = await prisma.product.create({
      data: {
        ...product,
        imageUrl: imageUrl || null,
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
    const { products, total, page, limit } = await listProducts(
      availableProductWhere,
      parseQuery(listProductsQuerySchema, req.query),
      availableProductInclude,
    );

    res.status(200).json({
      status: 'success',
      length: products.length,
      total,
      page,
      limit,
      data: products,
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
    const { show, ...query } = parseQuery(
      listProductsAdminQuerySchema,
      req.query,
    );
    const { products, total, page, limit } = await listProducts(
      {
        AND: [{ options: { some: {} } }, show ? adminShowFilters[show] : {}],
      },
      query,
      productInclude,
      true,
    );

    res.status(200).json({
      status: 'success',
      length: products.length,
      total,
      page,
      limit,
      data: products,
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

    if (req.body.isActive && !req.body.price && fetchedOption.price.isZero())
      return next(
        new AppError(
          'Add a price before you show this size on the website',
          400,
        ),
      );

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
