export function averageCost(oldStock: number, oldCost: number | null, qty: number, unitCost: number) {
  // Unknown old cost: use the new price instead of averaging with zero.
  if (oldCost === null || oldStock <= 0) return unitCost;
  return Math.round(((oldStock * oldCost + qty * unitCost) / (oldStock + qty)) * 100) / 100;
}

export function profit(f: { sales: number; tax: number; refunds: number; cost: number; expenses: number }) {
  const revenue = f.sales - f.tax - f.refunds;
  const gross = revenue - f.cost;
  return { revenue, gross, net: gross - f.expenses };
}
