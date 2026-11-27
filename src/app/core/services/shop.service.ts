import { Injectable, effect, signal } from '@angular/core';
import {
  APPOINTMENTS,
  CLIENTS,
  MECHANICS,
  PARTS,
  SERVICES,
  SERVICE_ORDERS,
  VEHICLES,
} from '../../data/mock';
import { nextStatus } from '../../data/query';
import type {
  Appointment,
  AppointmentStatus,
  Client,
  Mechanic,
  OrderItem,
  OrderStatus,
  Part,
  Service,
  ServiceOrder,
  Vehicle,
} from '../../data/types';

/** A draft line item used when composing an order in the modal. */
export interface DraftItem {
  type: OrderItem['type'];
  refId: number;
  name: string;
  price: number;
  qty: number;
}

/** Persisted filter state for the service-orders table. */
export interface OrderListFilters {
  query: string;
  status: OrderStatus | '';
  mechanicId: number | null;
  days: number;
}

const EMPTY_FILTERS: OrderListFilters = { query: '', status: '', mechanicId: null, days: 0 };

const STORAGE_KEY = 'as-shop';

function round(n: number): number {
  return Math.round(n);
}

/** Item totals + labor. */
function computeTotal(items: OrderItem[], labor: number): number {
  return round(items.reduce((s, it) => s + it.price * it.qty, 0) + labor);
}

interface Persisted {
  serviceOrders: ServiceOrder[];
  vehicles: Vehicle[];
  clients: Client[];
  parts: Part[];
  appointments: Appointment[];
  orderFilters: OrderListFilters;
}

function load(): Persisted {
  const fallback: Persisted = {
    serviceOrders: SERVICE_ORDERS,
    vehicles: VEHICLES,
    clients: CLIENTS,
    parts: PARTS,
    appointments: APPOINTMENTS,
    orderFilters: EMPTY_FILTERS,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return {
        ...fallback,
        ...s,
        orderFilters: { ...EMPTY_FILTERS, ...(s.orderFilters ?? {}) },
      };
    }
  } catch {}
  return fallback;
}

let orderSeq = 1000;
let apptSeq = 5000;
let vehicleSeq = 2000;
let clientSeq = 3000;
let partSeq = 4000;
let itemSeq = 90000;

function buildItems(draft: DraftItem[]): OrderItem[] {
  return draft.map((d) => ({ id: ++itemSeq, type: d.type, refId: d.refId, name: d.name, price: d.price, qty: d.qty }));
}

@Injectable({ providedIn: 'root' })
export class ShopService {
  private initial = load();

  readonly serviceOrders = signal<ServiceOrder[]>(this.initial.serviceOrders);
  readonly vehicles = signal<Vehicle[]>(this.initial.vehicles);
  readonly clients = signal<Client[]>(this.initial.clients);
  readonly services = signal<Service[]>(SERVICES);
  readonly parts = signal<Part[]>(this.initial.parts);
  readonly appointments = signal<Appointment[]>(this.initial.appointments);
  readonly mechanics = signal<Mechanic[]>(MECHANICS);

  /** persisted filters for the orders page */
  readonly orderFilters = signal<OrderListFilters>(this.initial.orderFilters);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            serviceOrders: this.serviceOrders(),
            vehicles: this.vehicles(),
            clients: this.clients(),
            parts: this.parts(),
            appointments: this.appointments(),
            orderFilters: this.orderFilters(),
          })
        );
      } catch {}
    });
  }

  // ---- service orders ----
  createOrder(input: {
    vehicleId: number;
    mechanicId: number;
    items: DraftItem[];
    labor: number;
    km: number;
    dueAt: string;
    notes: string;
    status?: OrderStatus;
  }): ServiceOrder {
    const id = ++orderSeq;
    const vehicle = this.vehicles().find((v) => v.id === input.vehicleId);
    const items = buildItems(input.items);
    const labor = round(input.labor);
    const order: ServiceOrder = {
      id,
      code: `OS-${String(id).padStart(6, '0')}`,
      vehicleId: input.vehicleId,
      clientId: vehicle?.clientId ?? 0,
      mechanicId: input.mechanicId,
      status: input.status ?? 'orcamento',
      items,
      labor,
      total: computeTotal(items, labor),
      km: input.km,
      createdAt: new Date().toISOString(),
      dueAt: input.dueAt,
      notes: input.notes,
    };
    this.serviceOrders.update((arr) => [order, ...arr]);
    return order;
  }

  updateOrder(id: number, patch: Partial<Omit<ServiceOrder, 'id' | 'code'>>) {
    this.serviceOrders.update((arr) =>
      arr.map((o) => {
        if (o.id !== id) return o;
        const merged = { ...o, ...patch };
        // Keep the total consistent whenever items/labor change.
        merged.total = computeTotal(merged.items, merged.labor);
        return merged;
      })
    );
  }

  setOrderItems(id: number, draft: DraftItem[], labor: number) {
    const items = buildItems(draft);
    this.updateOrder(id, { items, labor: round(labor) });
  }

  addOrderItem(id: number, item: DraftItem) {
    const order = this.serviceOrders().find((o) => o.id === id);
    if (!order) return;
    const items = [...order.items, { id: ++itemSeq, ...item }];
    this.updateOrder(id, { items });
  }

  removeOrderItem(orderId: number, itemId: number) {
    const order = this.serviceOrders().find((o) => o.id === orderId);
    if (!order) return;
    this.updateOrder(orderId, { items: order.items.filter((it) => it.id !== itemId) });
  }

  advanceOrderStatus(id: number): OrderStatus | null {
    const order = this.serviceOrders().find((o) => o.id === id);
    if (!order) return null;
    const next = nextStatus(order.status);
    if (!next) return null;
    this.updateOrder(id, { status: next });
    return next;
  }

  setOrderStatus(id: number, status: OrderStatus) {
    this.updateOrder(id, { status });
  }

  setOrderFilters(patch: Partial<OrderListFilters>) {
    this.orderFilters.update((f) => ({ ...f, ...patch }));
  }

  resetOrderFilters() {
    this.orderFilters.set(EMPTY_FILTERS);
  }

  // ---- appointments ----
  bookAppointment(input: {
    vehicleId: number;
    serviceId: number;
    mechanicId: number;
    datetime: string;
    notes?: string;
  }): Appointment {
    const id = ++apptSeq;
    const vehicle = this.vehicles().find((v) => v.id === input.vehicleId);
    const service = this.services().find((s) => s.id === input.serviceId);
    const appointment: Appointment = {
      id,
      vehicleId: input.vehicleId,
      clientId: vehicle?.clientId ?? 0,
      serviceId: input.serviceId,
      mechanicId: input.mechanicId,
      datetime: input.datetime,
      duration: service?.estimatedTime ?? 60,
      status: 'agendado',
      notes: input.notes ?? '',
    };
    this.appointments.update((arr) => [appointment, ...arr]);
    return appointment;
  }

  setAppointmentStatus(id: number, status: AppointmentStatus) {
    this.appointments.update((arr) => arr.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  /** Promote an appointment into a new service order. */
  startOrderFromAppointment(appointmentId: number): ServiceOrder | null {
    const appt = this.appointments().find((a) => a.id === appointmentId);
    if (!appt) return null;
    const service = this.services().find((s) => s.id === appt.serviceId);
    const vehicle = this.vehicles().find((v) => v.id === appt.vehicleId);
    const order = this.createOrder({
      vehicleId: appt.vehicleId,
      mechanicId: appt.mechanicId,
      items: service
        ? [{ type: 'service', refId: service.id, name: service.name, price: service.price, qty: 1 }]
        : [],
      labor: 0,
      km: vehicle?.km ?? 0,
      dueAt: appt.datetime,
      notes: appt.notes,
      status: 'aprovada',
    });
    this.appointments.update((arr) =>
      arr.map((a) => (a.id === appointmentId ? { ...a, status: 'em_andamento', orderId: order.id } : a))
    );
    return order;
  }

  // ---- vehicles & clients ----
  addVehicle(v: Omit<Vehicle, 'id'>): Vehicle {
    const id = ++vehicleSeq;
    const vehicle: Vehicle = { ...v, id };
    this.vehicles.update((arr) => [vehicle, ...arr]);
    return vehicle;
  }

  updateVehicle(id: number, patch: Partial<Vehicle>) {
    this.vehicles.update((arr) => arr.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  }

  addClient(c: Omit<Client, 'id' | 'since'>): Client {
    const id = ++clientSeq;
    const client: Client = { ...c, id, since: new Date().toISOString().slice(0, 10) };
    this.clients.update((arr) => [client, ...arr]);
    return client;
  }

  updateClient(id: number, patch: Partial<Client>) {
    this.clients.update((arr) => arr.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  // ---- parts / stock ----
  addPart(p: Omit<Part, 'id'>): Part {
    const id = ++partSeq;
    const part: Part = { ...p, id };
    this.parts.update((arr) => [part, ...arr]);
    return part;
  }

  updatePart(id: number, patch: Partial<Part>) {
    this.parts.update((arr) => arr.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  adjustStock(id: number, delta: number) {
    this.parts.update((arr) =>
      arr.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p))
    );
  }

  setStock(id: number, value: number) {
    this.parts.update((arr) =>
      arr.map((p) => (p.id === id ? { ...p, stock: Math.max(0, Math.round(value)) } : p))
    );
  }

  reset() {
    this.serviceOrders.set(SERVICE_ORDERS);
    this.vehicles.set(VEHICLES);
    this.clients.set(CLIENTS);
    this.services.set(SERVICES);
    this.parts.set(PARTS);
    this.appointments.set(APPOINTMENTS);
    this.mechanics.set(MECHANICS);
    this.orderFilters.set(EMPTY_FILTERS);
  }
}
