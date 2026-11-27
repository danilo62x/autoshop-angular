import type {
  Appointment,
  Client,
  DashboardMetrics,
  Mechanic,
  OrderStatus,
  Part,
  Service,
  ServiceCategory,
  ServiceOrder,
  SeriesPoint,
  Vehicle,
} from './types'

// ---- Lookups ------------------------------------------------------------

export function vehicleById(list: Vehicle[], id: number): Vehicle | undefined {
  return list.find((v) => v.id === id)
}
export function clientById(list: Client[], id: number): Client | undefined {
  return list.find((c) => c.id === id)
}
export function mechanicById(list: Mechanic[], id: number): Mechanic | undefined {
  return list.find((m) => m.id === id)
}
export function serviceById(list: Service[], id: number): Service | undefined {
  return list.find((s) => s.id === id)
}
export function partById(list: Part[], id: number): Part | undefined {
  return list.find((p) => p.id === id)
}

export function vehicleLabel(v: Vehicle | undefined): string {
  return v ? `${v.brand} ${v.model} ${v.year}` : '—'
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'revisao',
  'freios',
  'suspensao',
  'eletrica',
  'motor',
  'pneus',
  'arcondicionado',
]

/** All order statuses in their natural workflow order. */
export const ORDER_STATUSES: OrderStatus[] = [
  'orcamento',
  'aprovada',
  'execucao',
  'aguardando_peca',
  'pronta',
  'entregue',
]

/** The next status in the workflow, or null when already delivered. */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  const i = ORDER_STATUSES.indexOf(status)
  return i >= 0 && i < ORDER_STATUSES.length - 1 ? ORDER_STATUSES[i + 1] : null
}

/** Orders considered "open" (not delivered). */
export function isOpenOrder(o: ServiceOrder): boolean {
  return o.status !== 'entregue'
}

// ---- Service order filters / pagination ---------------------------------

export interface OrderFilters {
  query?: string
  status?: OrderStatus | ''
  mechanicId?: number | null
  /** number of days back; 0 / undefined = all */
  days?: number
}

export function filterOrders(
  list: ServiceOrder[],
  vehicles: Vehicle[],
  clients: Client[],
  f: OrderFilters
): ServiceOrder[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter((o) => {
      const v = vehicleById(vehicles, o.vehicleId)
      const c = clientById(clients, o.clientId)
      return (
        o.code.toLowerCase().includes(q) ||
        (v && (v.plate.toLowerCase().includes(q) || `${v.brand} ${v.model}`.toLowerCase().includes(q))) ||
        (c && c.name.toLowerCase().includes(q))
      )
    })
  }
  if (f.status) out = out.filter((o) => o.status === f.status)
  if (f.mechanicId != null) out = out.filter((o) => o.mechanicId === f.mechanicId)
  if (f.days && f.days > 0) {
    const cutoff = Date.now() - f.days * 86_400_000
    out = out.filter((o) => +new Date(o.createdAt) >= cutoff)
  }
  return [...out].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
}

export function paginate<T>(list: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize
  return list.slice(start, start + pageSize)
}

export function ordersForVehicle(list: ServiceOrder[], vehicleId: number): ServiceOrder[] {
  return list
    .filter((o) => o.vehicleId === vehicleId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
}

/** Full service history (orders) for every vehicle a client owns. */
export function vehicleHistory(orders: ServiceOrder[], vehicleId: number): ServiceOrder[] {
  return ordersForVehicle(orders, vehicleId)
}

export function ordersForClient(list: ServiceOrder[], clientId: number): ServiceOrder[] {
  return list
    .filter((o) => o.clientId === clientId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
}

export function vehiclesForClient(list: Vehicle[], clientId: number): Vehicle[] {
  return list.filter((v) => v.clientId === clientId)
}

// ---- Stock --------------------------------------------------------------

export interface PartFilters {
  query?: string
  lowStockOnly?: boolean
  supplier?: string
}

export function filterParts(list: Part[], f: PartFilters): Part[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter((p) => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q))
  }
  if (f.supplier) out = out.filter((p) => p.supplier === f.supplier)
  if (f.lowStockOnly) out = out.filter(isLowStock)
  return out
}

export function isLowStock(p: Part): boolean {
  return p.stock <= p.minStock
}

export function lowStock(list: Part[]): Part[] {
  return list.filter(isLowStock).sort((a, b) => a.stock - a.minStock - (b.stock - b.minStock))
}

export function suppliers(list: Part[]): string[] {
  return [...new Set(list.map((p) => p.supplier))].sort()
}

// ---- Date helpers -------------------------------------------------------

export function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function isToday(iso: string): boolean {
  return ymd(new Date(iso)) === ymd(new Date())
}

export function appointmentsForDay(list: Appointment[], dayKey: string): Appointment[] {
  return list
    .filter((a) => ymd(new Date(a.datetime)) === dayKey)
    .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
}

// ---- Dashboard metrics --------------------------------------------------

export function computeMetrics(orders: ServiceOrder[], parts: Part[]): DashboardMetrics {
  const open = orders.filter(isOpenOrder)
  const delivered = orders.filter((o) => o.status === 'entregue')
  const revenue = delivered.reduce((s, o) => s + o.total, 0)
  const todayOrders = orders.filter((o) => isToday(o.createdAt)).length
  return {
    openOrders: open.length,
    revenue,
    avgTicket: delivered.length ? Math.round(revenue / delivered.length) : 0,
    todayOrders,
    lowStockParts: parts.filter(isLowStock).length,
  }
}

/** Count of orders grouped by status (for the board / chips). */
export function countByStatus(orders: ServiceOrder[]): Record<OrderStatus, number> {
  const out = {
    orcamento: 0,
    aprovada: 0,
    execucao: 0,
    aguardando_peca: 0,
    pronta: 0,
    entregue: 0,
  } as Record<OrderStatus, number>
  for (const o of orders) out[o.status]++
  return out
}

/** Most-performed services across all order items (services only), ranked. */
export function topServices(
  orders: ServiceOrder[],
  services: Service[],
  limit = 5
): { service: Service; count: number; revenue: number }[] {
  const counts = new Map<number, { count: number; revenue: number }>()
  for (const o of orders) {
    for (const it of o.items) {
      if (it.type !== 'service') continue
      const cur = counts.get(it.refId) ?? { count: 0, revenue: 0 }
      cur.count += it.qty
      cur.revenue += it.price * it.qty
      counts.set(it.refId, cur)
    }
  }
  return [...counts.entries()]
    .map(([id, v]) => ({ service: serviceById(services, id)!, count: v.count, revenue: v.revenue }))
    .filter((x) => x.service)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

/** Daily revenue series passthrough (mock data already aligned to last 14d). */
export function revenueSeries(series: SeriesPoint[], days = 14): SeriesPoint[] {
  return series.slice(-days)
}
