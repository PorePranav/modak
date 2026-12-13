import z from 'zod';

export const addCartItemSchema = z.object({
  productId: z.cuid2('Product id is not valid'),
  quantity: z
    .number('Quantity must be a number')
    .int('Quantity must be a whole number')
    .positive('Please enter a valid quantity'),
});

export const updateCartItemSchema = {
  params: z.object({
    cartItemId: z.cuid2('Cart item is not valid'),
  }),
  body: z.object({
    quantity: z.number().int().positive('Please enter valid quantity'),
  }),
};
