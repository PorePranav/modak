import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { calculateGst, sumGst } from '../utils/gstUtils';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';

export const addCartItem = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;

    const { productOptionId, quantity } = req.body;

    const fetchedCart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!fetchedCart) return next(new AppError(`Cart not found`, 404));

    const fetchedOption = await prisma.productOption.findFirst({
      where: {
        id: productOptionId,
        isActive: true,
        product: { isActive: true },
      },
    });

    if (!fetchedOption)
      return next(new AppError('This product is not available', 404));

    const newCartItem = await prisma.cartItem.upsert({
      where: {
        cartId_productOptionId: {
          cartId: fetchedCart.id,
          productOptionId,
        },
      },
      create: {
        cartId: fetchedCart.id,
        productOptionId,
        quantity,
      },
      update: {
        quantity: {
          increment: quantity,
        },
      },
    });

    res.status(201).json({
      status: 'success',
      data: newCartItem,
    });
  },
);

export const getCart = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;

    const fetchedCart = await prisma.cart.findUnique({
      where: { userId },
      select: {
        id: true,
        items: {
          select: {
            id: true,
            quantity: true,
            productOption: {
              select: {
                id: true,
                label: true,
                price: true,
                isActive: true,
                product: {
                  select: {
                    id: true,
                    name: true,
                    description: true,
                    imageUrl: true,
                    gstRate: true,
                    minLeadDays: true,
                    isActive: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!fetchedCart) return next(new AppError('Cart not found', 404));

    const totalCartPrice = fetchedCart.items
      .reduce(
        (total, item) => total.add(item.productOption.price.mul(item.quantity)),
        new Prisma.Decimal(0),
      )
      .toNumber();

    const { taxableValue, cgstAmount, sgstAmount } = sumGst(
      fetchedCart.items.map(({ productOption, quantity }) =>
        calculateGst(
          productOption.price.mul(quantity),
          productOption.product.gstRate,
        ),
      ),
    );

    res.status(200).json({
      status: 'success',
      data: {
        ...fetchedCart,
        totalCartPrice,
        taxableValue: taxableValue.toNumber(),
        cgstAmount: cgstAmount.toNumber(),
        sgstAmount: sgstAmount.toNumber(),
      },
    });
  },
);

export const updateCartItem = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;
    const { cartItemId } = req.params;
    const { quantity } = req.body;

    if (typeof cartItemId !== 'string') {
      return next(new AppError('Invalid cart item ID', 400));
    }

    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id: cartItemId,
        cart: {
          userId,
        },
      },
    });

    if (!cartItem) {
      return next(new AppError('Cart item not found', 404));
    }

    const updatedCartItem = await prisma.cartItem.update({
      where: {
        id: cartItemId,
      },
      data: {
        quantity,
      },
    });

    res.status(200).json({
      status: 'success',
      data: updatedCartItem,
    });
  },
);

export const removeCartItem = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;
    const cartItemId = req.params.cartItemId as string;

    const removedItem = await prisma.cartItem.deleteMany({
      where: { id: cartItemId, cart: { userId } },
    });

    if (removedItem.count === 0)
      return next(new AppError('Cart item not found', 404));

    res.status(200).json({
      status: 'success',
    });
  },
);

export const clearCart = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;

    const fetchedCart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!fetchedCart) return next(new AppError('Cart not found', 404));

    await prisma.cartItem.deleteMany({
      where: {
        cartId: fetchedCart.id,
      },
    });

    res.status(200).json({
      status: 'success',
    });
  },
);
