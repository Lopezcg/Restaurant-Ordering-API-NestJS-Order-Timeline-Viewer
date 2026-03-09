export enum EventType {
  CART_ITEM_ADDED = 'CART_ITEM_ADDED',
  CART_ITEM_UPDATED = 'CART_ITEM_UPDATED',
  CART_ITEM_REMOVED = 'CART_ITEM_REMOVED',
  PRICING_CALCULATED = 'PRICING_CALCULATED',
  ORDER_PLACED = 'ORDER_PLACED',
  ORDER_STATUS_CHANGED = 'ORDER_STATUS_CHANGED',
  VALIDATION_FAILED = 'VALIDATION_FAILED',
}

export enum EventSource {
  API = 'api',
  WORKER = 'worker',
  UI = 'ui',
}

export interface OrderEvent {
  eventId: string;
  timestamp: string;
  orderId: string;
  userId: string;
  type: EventType;
  source: EventSource;
  correlationId: string;
  payload: Record<string, any>;
}
