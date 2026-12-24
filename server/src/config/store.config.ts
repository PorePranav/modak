export const STORE_LOCATION = {
  latitude: 18.4796541,
  longitude: 73.8312695,
} as const;

export const MIN_LEAD_DAYS = 3;
export const MAX_DELIVERY_DISTANCE_KM = 20;
export const ROUTING_TIMEOUT_MS = 5000;

export const DELIVERY_FEE_TIERS = [
  { upToKm: 2, fee: 50 },
  { upToKm: 5, fee: 65 },
  { upToKm: 7, fee: 90 },
  { upToKm: 10, fee: 120 },
  { upToKm: 15, fee: 160 },
] as const;

export const DELIVERY_FEE_PER_KM = 10;

export const DASHBOARD_DAYS_AHEAD = 14;

export const PENDING_ORDER_EXPIRY_MINUTES = 60;
export const PENDING_ORDER_BATCH_SIZE = 20;
