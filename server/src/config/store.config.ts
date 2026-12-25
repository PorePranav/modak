export const STORE_NAME = 'Gokhale Bandhu';
export const STORE_STATE = { name: 'Maharashtra', code: '27' } as const;

export const STORE_LOCATION = {
  latitude: 18.4796541,
  longitude: 73.8312695,
} as const;

export const ROUTING_TIMEOUT_MS = 5000;

export const DASHBOARD_DAYS_AHEAD = 14;
export const MAX_REPORT_DAYS = 366;
export const MAX_PREP_DAYS = 31;
export const MAX_ORDERS_PER_PRINT = 100;

export const DUE_AGE_LIMITS_IN_DAYS = [30, 60, 90] as const;

export const DEFAULT_INVOICE_PREFIX = 'R';
export const INVOICE_BATCH_SIZE = 100;

export const PENDING_ORDER_EXPIRY_MINUTES = 60;
export const PENDING_ORDER_BATCH_SIZE = 20;
