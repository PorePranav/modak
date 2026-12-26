export const IS_PRODUCTION =
  process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

export const isBorzoEnabled = () => Boolean(process.env.BORZO_AUTH_TOKEN);
