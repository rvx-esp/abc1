const WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/** Delivered orders can be returned within 7 days of delivery. */
export function canReturn(order: { status: string; deliveredAt: Date | null }, now = Date.now()) {
  return order.status === "DELIVERED" && !!order.deliveredAt && now - order.deliveredAt.getTime() <= WINDOW_MS;
}
