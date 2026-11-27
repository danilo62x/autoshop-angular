import { Injectable, effect, signal } from '@angular/core';

/** Contact details captured on the public booking wizard. */
export interface BookingContact {
  name: string;
  email: string;
  phone: string;
  plate: string;
  vehicle: string;
  notes: string;
}

const STORAGE_KEY = 'as-booking';

interface Persisted {
  step: number;
  serviceId: number | null;
  /** YYYY-MM-DD */
  date: string | null;
  /** "HH:mm" */
  time: string | null;
  contact: BookingContact;
}

const EMPTY_CONTACT: BookingContact = { name: '', email: '', phone: '', plate: '', vehicle: '', notes: '' };

function load(): Persisted {
  const fallback: Persisted = {
    step: 0,
    serviceId: null,
    date: null,
    time: null,
    contact: EMPTY_CONTACT,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { ...fallback, ...s, contact: { ...EMPTY_CONTACT, ...(s.contact ?? {}) } };
    }
  } catch {}
  return fallback;
}

/**
 * Wizard state for the public /agendar flow. Persisted so a half-finished
 * booking survives a refresh. Steps:
 *   0 service → 1 date+time → 2 your data → 3 confirmation
 */
@Injectable({ providedIn: 'root' })
export class BookingService {
  private initial = load();

  readonly step = signal(this.initial.step);
  readonly serviceId = signal<number | null>(this.initial.serviceId);
  /** YYYY-MM-DD */
  readonly date = signal<string | null>(this.initial.date);
  /** "HH:mm" */
  readonly time = signal<string | null>(this.initial.time);
  readonly contact = signal<BookingContact>(this.initial.contact);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            step: this.step(),
            serviceId: this.serviceId(),
            date: this.date(),
            time: this.time(),
            contact: this.contact(),
          })
        );
      } catch {}
    });
  }

  setStep(step: number) {
    this.step.set(step);
  }
  next() {
    this.step.set(Math.min(this.step() + 1, 3));
  }
  back() {
    this.step.set(Math.max(this.step() - 1, 0));
  }
  setService(id: number) {
    const changed = this.serviceId() !== id;
    this.serviceId.set(id);
    if (changed) this.time.set(null);
  }
  setDate(date: string | null) {
    this.date.set(date);
    this.time.set(null);
  }
  setTime(time: string | null) {
    this.time.set(time);
  }
  setContact(patch: Partial<BookingContact>) {
    this.contact.update((c) => ({ ...c, ...patch }));
  }
  reset() {
    this.step.set(0);
    this.serviceId.set(null);
    this.date.set(null);
    this.time.set(null);
    this.contact.set(EMPTY_CONTACT);
  }
}
