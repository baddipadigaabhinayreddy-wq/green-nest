export function customerUpdates(notifications, activityIds) {
  const orders = new Set(activityIds.orders || [])
  const bookings = new Set(activityIds.bookings || [])
  return [...notifications].reverse().filter(item =>
    (item.kind === 'order' && orders.has(item.recordId)) ||
    (item.kind === 'booking' && bookings.has(item.recordId))
  ).sort((a, b) => (b.date || '').localeCompare(a.date || ''))
}

export function updateDescription(update) {
  const label = update.kind === 'order' ? 'Order' : 'Booking'
  return {
    title: `${label} · ${update.status}`,
    detail: update.kind === 'order' ? `Order #${update.recordId}` : `Booking #${update.recordId}`,
    href: update.kind === 'order' ? '#/activity/orders' : '#/activity/bookings',
  }
}
