// Domain model for the auto repair shop (oficina mecânica) template.
// Human-readable labels (statuses, categories) render via i18n keys; raw
// values (names, plates, prices) live in the mock data and stores directly.

// ---- Clients ------------------------------------------------------------

export interface Client {
  id: number
  name: string
  email: string
  phone: string
  /** city / address line */
  city: string
  /** ISO date of first visit / signup */
  since: string
  notes: string
}

// ---- Vehicles -----------------------------------------------------------

export interface Vehicle {
  id: number
  /** license plate (raw, formatted via formatPlate) */
  plate: string
  brand: string
  model: string
  year: number
  /** current odometer reading in km */
  km: number
  color: string
  /** owning client id */
  clientId: number
}

// ---- Services & parts (catalog) -----------------------------------------

export type ServiceCategory = 'revisao' | 'freios' | 'suspensao' | 'eletrica' | 'motor' | 'pneus' | 'arcondicionado'

export interface Service {
  id: number
  name: string
  category: ServiceCategory
  /** labor price in BRL */
  price: number
  /** estimated time in minutes */
  estimatedTime: number
  description: string
}

export interface Part {
  id: number
  name: string
  /** internal SKU / part code */
  code: string
  /** sale price (BRL) */
  price: number
  /** unit cost (BRL) */
  cost: number
  stock: number
  minStock: number
  supplier: string
}

// ---- Mechanics ----------------------------------------------------------

export interface Mechanic {
  id: number
  name: string
  /** i18n key suffix under `specialties.<specialty>` */
  specialty: string
  avatar: string
  /** lifetime completed service orders */
  completedOrders: number
}

// ---- Service orders -----------------------------------------------------

/** orçamento → aprovada → em execução → aguardando peça → pronta → entregue */
export type OrderStatus =
  | 'orcamento'
  | 'aprovada'
  | 'execucao'
  | 'aguardando_peca'
  | 'pronta'
  | 'entregue'

export type OrderItemType = 'service' | 'part'

export interface OrderItem {
  /** unique within the order */
  id: number
  type: OrderItemType
  /** references Service.id or Part.id */
  refId: number
  name: string
  /** unit price snapshot */
  price: number
  qty: number
}

export interface ServiceOrder {
  id: number
  /** human code, e.g. "OS-001042" */
  code: string
  vehicleId: number
  clientId: number
  mechanicId: number
  status: OrderStatus
  items: OrderItem[]
  /** labor charge added on top of item totals */
  labor: number
  /** computed total (items + labor) — kept in sync by the store */
  total: number
  /** odometer reading at intake */
  km: number
  /** ISO date the vehicle came in */
  createdAt: string
  /** ISO date the work is expected to be ready */
  dueAt: string
  notes: string
}

// ---- Appointments (agenda) ----------------------------------------------

export type AppointmentStatus = 'agendado' | 'em_andamento' | 'concluido' | 'cancelado'

export interface Appointment {
  id: number
  vehicleId: number
  clientId: number
  /** primary service requested */
  serviceId: number
  mechanicId: number
  /** ISO date-time (start) */
  datetime: string
  /** snapshot of estimated duration in minutes */
  duration: number
  status: AppointmentStatus
  notes: string
  /** linked service order once started */
  orderId?: number
}

// ---- Dashboard metrics --------------------------------------------------

export interface DashboardMetrics {
  /** count of orders not yet delivered */
  openOrders: number
  /** revenue from delivered orders (mock period) */
  revenue: number
  /** average ticket across delivered orders */
  avgTicket: number
  /** orders that came in today */
  todayOrders: number
  /** number of parts at or below min stock */
  lowStockParts: number
}

export interface SeriesPoint {
  /** ISO date (day) */
  date: string
  revenue: number
  orders: number
}
