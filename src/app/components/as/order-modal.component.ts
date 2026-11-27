import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService, type DraftItem } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { vehicleById, clientById } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import type { ServiceOrder } from '../../data/types';
import { ModalComponent } from '../ui/modal.component';
import { IconComponent } from '../ui/icon-base.component';
import { ServiceItemRowComponent } from './service-item-row.component';

const todayPlus = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

@Component({
  selector: 'app-order-modal',
  standalone: true,
  imports: [FormsModule, TranslocoModule, ModalComponent, IconComponent, ServiceItemRowComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      *transloco="let t"
      [open]="open"
      [title]="order ? t('orders.editTitle') : t('orders.newTitle')"
      [subtitle]="order?.code"
      size="xl"
      (closed)="closeModal.emit()"
    >
      <div class="space-y-5">
        <!-- Header fields -->
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="space-y-1.5">
            <span class="block text-sm font-medium text-heading">{{ t('orders.vehicle') }}</span>
            <select [class]="ctrl" [ngModel]="vehicleId()" (ngModelChange)="vehicleId.set(+$event)">
              @for (v of shop.vehicles(); track v.id) {
                <option [value]="v.id">{{ v.plate }} — {{ v.brand }} {{ v.model }} {{ v.year }}</option>
              }
            </select>
            @if (selectedClient()) { <span class="text-xs text-muted">{{ t('orders.owner') }}: {{ selectedClient()!.name }}</span> }
          </label>
          <label class="space-y-1.5">
            <span class="block text-sm font-medium text-heading">{{ t('orders.mechanic') }}</span>
            <select [class]="ctrl" [ngModel]="mechanicId()" (ngModelChange)="mechanicId.set(+$event)">
              @for (m of shop.mechanics(); track m.id) {
                <option [value]="m.id">{{ m.name }}</option>
              }
            </select>
          </label>
          <label class="space-y-1.5">
            <span class="block text-sm font-medium text-heading">{{ t('orders.km') }}</span>
            <input type="number" [class]="ctrl" [ngModel]="km()" (ngModelChange)="km.set(+$event)" />
          </label>
          <label class="space-y-1.5">
            <span class="block text-sm font-medium text-heading">{{ t('orders.dueDate') }}</span>
            <input type="date" [class]="ctrl" [ngModel]="dueAt()" (ngModelChange)="dueAt.set($event)" />
          </label>
        </div>

        <!-- Add line items -->
        <div class="rounded-xl border border-themed p-4">
          <p class="mb-3 text-sm font-semibold text-heading">{{ t('orders.addItems') }}</p>
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="flex gap-2">
              <select [class]="ctrl" [ngModel]="pickService()" (ngModelChange)="pickService.set($event)">
                <option value="">{{ t('orders.selectService') }}</option>
                @for (s of shop.services(); track s.id) {
                  <option [value]="s.id">{{ s.name }} · {{ fc(s.price) }}</option>
                }
              </select>
              <button
                type="button"
                [disabled]="!pickService()"
                (click)="addService()"
                class="flex h-10 shrink-0 items-center gap-1 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
              >
                <app-icon name="plus" [size]="15" />
              </button>
            </div>
            <div class="flex gap-2">
              <select [class]="ctrl" [ngModel]="pickPart()" (ngModelChange)="pickPart.set($event)">
                <option value="">{{ t('orders.selectPart') }}</option>
                @for (p of shop.parts(); track p.id) {
                  <option [value]="p.id">{{ p.name }} · {{ fc(p.price) }}</option>
                }
              </select>
              <button
                type="button"
                [disabled]="!pickPart()"
                (click)="addPart()"
                class="flex h-10 shrink-0 items-center gap-1 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
              >
                <app-icon name="plus" [size]="15" />
              </button>
            </div>
          </div>

          <div class="mt-4 space-y-2">
            @if (items().length === 0) {
              <p class="py-4 text-center text-sm text-muted">{{ t('orders.noItems') }}</p>
            } @else {
              @for (it of items(); track $index) {
                <app-service-item-row
                  [type]="it.type"
                  [name]="it.name"
                  [price]="it.price"
                  [qty]="it.qty"
                  [removable]="true"
                  (remove)="removeAt($index)"
                />
              }
            }
          </div>
        </div>

        <!-- Totals + notes -->
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="space-y-1.5">
            <span class="block text-sm font-medium text-heading">{{ t('orders.labor') }}</span>
            <input type="number" [class]="ctrl" [ngModel]="labor()" (ngModelChange)="labor.set(+$event)" />
          </label>
          <label class="space-y-1.5">
            <span class="block text-sm font-medium text-heading">{{ t('orders.notes') }}</span>
            <input type="text" [class]="ctrl" [ngModel]="notes()" (ngModelChange)="notes.set($event)" [placeholder]="t('orders.notesPlaceholder')" />
          </label>
        </div>

        <div class="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 dark:bg-brand-500/10">
          <span class="text-sm font-medium text-muted">{{ t('orders.total') }}</span>
          <span class="text-xl font-bold text-brand-600 dark:text-brand-400">{{ fc(total()) }}</span>
        </div>

        <div class="flex justify-end gap-2">
          <button type="button" (click)="closeModal.emit()" class="rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('common.cancel') }}
          </button>
          <button type="button" (click)="handleSave()" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('common.save') }}
          </button>
        </div>
      </div>
    </app-modal>
  `,
})
export class OrderModalComponent implements OnChanges {
  shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  @Input() open = false;
  /** when set, edit this order; otherwise create a new one */
  @Input() order: ServiceOrder | null = null;
  @Output() closeModal = new EventEmitter<void>();

  readonly ctrl = 'h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring';

  readonly vehicleId = signal(0);
  readonly mechanicId = signal(0);
  readonly labor = signal(0);
  readonly km = signal(0);
  readonly dueAt = signal(todayPlus(2));
  readonly notes = signal('');
  readonly items = signal<DraftItem[]>([]);
  readonly pickService = signal('');
  readonly pickPart = signal('');

  readonly total = computed(() => this.items().reduce((s, it) => s + it.price * it.qty, 0) + (Number(this.labor()) || 0));

  selectedClient() {
    return clientById(this.shop.clients(), vehicleById(this.shop.vehicles(), this.vehicleId())?.clientId ?? -1);
  }

  ngOnChanges(changes: SimpleChanges) {
    if ((changes['open'] || changes['order']) && this.open) {
      this.resetForm();
    }
  }

  private resetForm() {
    const order = this.order;
    if (order) {
      this.vehicleId.set(order.vehicleId);
      this.mechanicId.set(order.mechanicId);
      this.labor.set(order.labor);
      this.km.set(order.km);
      this.dueAt.set(order.dueAt.slice(0, 10));
      this.notes.set(order.notes);
      this.items.set(order.items.map((it) => ({ type: it.type, refId: it.refId, name: it.name, price: it.price, qty: it.qty })));
    } else {
      const first = this.shop.vehicles()[0];
      this.vehicleId.set(first?.id ?? 0);
      this.mechanicId.set(this.shop.mechanics()[0]?.id ?? 0);
      this.labor.set(0);
      this.km.set(first?.km ?? 0);
      this.dueAt.set(todayPlus(2));
      this.notes.set('');
      this.items.set([]);
    }
    this.pickService.set('');
    this.pickPart.set('');
  }

  addService() {
    const id = Number(this.pickService());
    const s = this.shop.services().find((x) => x.id === id);
    if (!s) return;
    this.items.update((prev) => {
      const existing = prev.find((it) => it.type === 'service' && it.refId === id);
      if (existing) return prev.map((it) => (it === existing ? { ...it, qty: it.qty + 1 } : it));
      return [...prev, { type: 'service', refId: id, name: s.name, price: s.price, qty: 1 }];
    });
    this.pickService.set('');
  }

  addPart() {
    const id = Number(this.pickPart());
    const p = this.shop.parts().find((x) => x.id === id);
    if (!p) return;
    this.items.update((prev) => {
      const existing = prev.find((it) => it.type === 'part' && it.refId === id);
      if (existing) return prev.map((it) => (it === existing ? { ...it, qty: it.qty + 1 } : it));
      return [...prev, { type: 'part', refId: id, name: p.name, price: p.price, qty: 1 }];
    });
    this.pickPart.set('');
  }

  removeAt(idx: number) {
    this.items.update((prev) => prev.filter((_, i) => i !== idx));
  }

  handleSave() {
    if (this.items().length === 0) {
      this.ui.notifyError(this.transloco.translate('orders.needItem'));
      return;
    }
    const order = this.order;
    if (order) {
      this.shop.updateOrder(order.id, {
        vehicleId: this.vehicleId(),
        mechanicId: this.mechanicId(),
        km: Number(this.km()) || 0,
        dueAt: this.dueAt(),
        notes: this.notes(),
        clientId: vehicleById(this.shop.vehicles(), this.vehicleId())?.clientId ?? order.clientId,
      });
      this.shop.setOrderItems(order.id, this.items(), Number(this.labor()) || 0);
      this.ui.notifySuccess(this.transloco.translate('orders.saved'));
    } else {
      this.shop.createOrder({
        vehicleId: this.vehicleId(),
        mechanicId: this.mechanicId(),
        items: this.items(),
        labor: Number(this.labor()) || 0,
        km: Number(this.km()) || 0,
        dueAt: this.dueAt(),
        notes: this.notes(),
      });
      this.ui.notifySuccess(this.transloco.translate('orders.created'));
    }
    this.closeModal.emit();
  }

  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
}
