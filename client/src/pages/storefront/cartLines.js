// Checks the saved cart against the store's current products:
// current price, stock still available, product still on sale.
export function reconcile(lines, products) {
  const byId = new Map(products.map((p) => [p.id, p]));
  return lines.map((l) => {
    const p = byId.get(l.productId);
    if (!p) return { ...l, problem: 'This item is no longer available', unavailable: true };
    const optionsOk = (p.options || []).every((o) => o.values.includes(l.options?.[o.name])) &&
      Object.keys(l.options || {}).every((k) => (p.options || []).some((o) => o.name === k));
    if (!optionsOk) return { ...l, problem: 'Its options have changed — please add it again', unavailable: true };
    if (!p.madeToOrder && p.stock === 0) return { ...l, price: p.price, problem: 'Sold out', unavailable: true };
    const max = p.madeToOrder ? 99 : Math.min(99, p.stock);
    return {
      ...l,
      name: p.name,
      price: p.price,
      image: p.image || l.image,
      max,
      problem: l.quantity > max ? `Only ${max} left` : null,
      unavailable: false,
    };
  });
}

export const totals = (lines, shop = {}) => {
  const subtotal = lines.filter((l) => !l.unavailable).reduce((n, l) => n + l.price * Math.min(l.quantity, l.max ?? l.quantity), 0);
  const free = shop.freeDeliveryOver && subtotal >= shop.freeDeliveryOver;
  const delivery = subtotal > 0 && !free ? shop.deliveryFee || 0 : 0;
  return { subtotal, delivery, total: subtotal + delivery, free: Boolean(free) };
};
