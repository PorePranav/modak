export const STORE_NAME = 'Gokhale Bandhu';
export const STORE_STATE = { name: 'Maharashtra', code: '27' } as const;

export const STORE_LOCATION = {
  latitude: 18.4796541,
  longitude: 73.8312695,
} as const;

export const STORE_ADDRESS =
  'Shed No. 1, Sharada Industrial Estate, Nityanand Hall Lane, Sinhgad Road, Vitthalwadi, Hingne Khurd, Pune 411051';
export const STORE_PHONE = '9881763116';

export const BORZO_TEST_API_URL =
  'https://robotapitest-in.borzodelivery.com/api/business/1.8';
export const BORZO_TIMEOUT_MS = 15000;
export const BORZO_MOTORBIKE_ID = 8;
export const RIDER_WEIGHT_LIMITS_KG = [5, 10, 15, 20] as const;

export const ROUTING_TIMEOUT_MS = 5000;
export const MAP_LOOKUP_TIMEOUT_MS = 5000;

export const LOCATION_LINK_EXPIRY_DAYS = 7;

export const DASHBOARD_DAYS_AHEAD = 14;
export const MAX_REPORT_DAYS = 366;
export const MAX_PREP_DAYS = 31;
export const MAX_ORDERS_PER_PRINT = 100;

export const DUE_AGE_LIMITS_IN_DAYS = [30, 60, 90] as const;

export const DEFAULT_INVOICE_PREFIX = 'R';
export const INVOICE_BATCH_SIZE = 100;

export const PENDING_ORDER_EXPIRY_MINUTES = 60;
export const PENDING_ORDER_BATCH_SIZE = 20;
