import z from 'zod';

import { STORE_STATE } from '../config/store.config';

const GSTIN_CHARACTERS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const hasValidGstinCheckDigit = (gstin: string) => {
  const sum = [...gstin.slice(0, 14)].reduce((total, character, index) => {
    const product =
      GSTIN_CHARACTERS.indexOf(character) * (index % 2 === 0 ? 1 : 2);

    return total + Math.floor(product / 36) + (product % 36);
  }, 0);

  return GSTIN_CHARACTERS[(36 - (sum % 36)) % 36] === gstin[14];
};

export const createGstinSchema = (wrongStateMessage: string) =>
  z
    .string('GSTIN should be text')
    .trim()
    .toUpperCase()
    .refine(
      (gstin) =>
        !gstin ||
        (/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[\dA-Z]$/.test(gstin) &&
          hasValidGstinCheckDigit(gstin)),
      'This GSTIN is not valid. Please check it for typing mistakes',
    )
    .refine(
      (gstin) => !gstin || gstin.startsWith(STORE_STATE.code),
      wrongStateMessage,
    );
