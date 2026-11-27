import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { clientById, mechanicById, nextStatus, vehicleById } from '../../data/query';
import { formatCurrency, formatDate, formatNumber } from '../../lib/format';
import type { ServiceOrder } from '../../data/types';
import { DrawerComponent } from '../ui/drawer.component';
import { IconComponent } from '../ui/icon-base.component';
import { StatusPillComponent } from './status-pill.component';
import { ServiceItemRowComponent } from './service-item-row.component';
import { PlateBadgeComponent } from './plate-badge.component';

@Component({
  selector: 'app-order-drawer',
  standalone: true,
  imports: [
    TranslocoModule,
    DrawerComponent,
    IconComponent,
    StatusPillComponent,
    ServiceItemRowComponent,
    PlateBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer
      *transloco="let t"
      [open]="order !== null"
      [title]="order?.code"
      [subtitle]="order ? t('orderStatuses.' + order.status) : undefined"
      width="max-w-lg"
      [hasFooter]="order !== null"
      (closed)="closed.emit()"
    >
      @if (order) {
        <div class="space-y-6">
          <div class="flex items-center justify-between">
            <app-status-pill [status]="order.status" />
            @if (vehicle()) { <app-plate-badge [plate]="vehicle()!.plate" /> }
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-themed p-3">
              <p class="text-xs text-muted">{{ t('orders.vehicle') }}</p>
              <p class="mt-0.5 text-sm font-semibold text-heading">{{ vehicle() ? vehicle()!.brand + ' ' + vehicle()!.model : '—' }}</p>
              <p class="text-xs text-muted">{{ vehicle() ? fn(order.km) + ' km' : '' }}</p>
            </div>
            <div class="rounded-xl border border-themed p-3">
              <p class="text-xs text-muted">{{ t('orders.client') }}</p>
              <p class="mt-0.5 truncate text-sm font-semibold text-heading">{{ client()?.name ?? '—' }}</p>
              <p class="truncate text-xs text-muted">{{ client()?.phone ?? '' }}</p>
            </div>
            <div class="rounded-xl border border-themed p-3">
              <p class="text-xs text-muted">{{ t('orders.mechanic') }}</p>
              <p class="mt-0.5 text-sm font-semibold text-heading">{{ mechanic()?.name ?? '—' }}</p>
            </div>
            <div class="rounded-xl border border-themed p-3">
              <p class="text-xs text-muted">{{ t('orders.dueDate') }}</p>
              <p class="mt-0.5 text-sm font-semibold text-heading">{{ fd(order.dueAt) }}</p>
              <p class="text-xs text-muted">{{ t('orders.in', { date: fd(order.createdAt) }) }}</p>
            </div>
          </div>

          <div>
            <p class="mb-2 text-sm font-semibold text-heading">{{ t('orders.items') }}</p>
            <div class="space-y-2">
              @for (it of order.items; track it.id) {
                <app-service-item-row [type]="it.type" [name]="it.name" [price]="it.price" [qty]="it.qty" />
              }
            </div>
          </div>

          <div class="space-y-1.5 rounded-xl border border-themed p-4 text-sm">
            <div class="flex justify-between text-muted"><span>{{ t('orders.itemsTotal') }}</span><span>{{ fc(itemsTotal()) }}</span></div>
            <div class="flex justify-between text-muted"><span>{{ t('orders.labor') }}</span><span>{{ fc(order.labor) }}</span></div>
            <div class="flex justify-between border-t border-themed pt-2 text-base font-bold text-heading"><span>{{ t('orders.total') }}</span><span class="text-brand-600 dark:text-brand-400">{{ fc(order.total) }}</span></div>
          </div>

          @if (order.notes) {
            <div class="rounded-xl bg-gray-50 p-3 text-sm text-muted dark:bg-gray-800/50">
              <p class="mb-1 font-medium text-heading">{{ t('orders.notes') }}</p>
              {{ order.notes }}
            </div>
          }
        </div>
      }

      <div drawerFooter>
        @if (order) {
          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="edit.emit(order)"
              class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <app-icon name="edit" [size]="16" /> {{ t('common.edit') }}
            </button>
            @if (next()) {
              <button
                type="button"
                (click)="handleAdvance()"
                class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <app-icon name="arrow-right" [size]="16" /> {{ t('orders.advanceTo', { status: t('orderStatuses.' + next()) }) }}
              </button>
            } @else {
              <span class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-success-50 text-sm font-medium text-success-600 dark:bg-success-500/15">
                <app-icon name="check-circle" [size]="16" /> {{ t('orders.delivered') }}
              </span>
            }
          </div>
        }
      </div>
    </app-drawer>
  `,
})
export class OrderDrawerComponent {
  private shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  @Input() order: ServiceOrder | null = null;
  @Output() closed = new EventEmitter<void>();
  @Output() edit = new EventEmitter<ServiceOrder>();

  vehicle() {
    return this.order ? vehicleById(this.shop.vehicles(), this.order.vehicleId) : undefined;
  }
  client() {
    return this.order ? clientById(this.shop.clients(), this.order.clientId) : undefined;
  }
  mechanic() {
    return this.order ? mechanicById(this.shop.mechanics(), this.order.mechanicId) : undefined;
  }
  next() {
    return this.order ? nextStatus(this.order.status) : null;
  }
  itemsTotal() {
    return this.order ? this.order.items.reduce((s, it) => s + it.price * it.qty, 0) : 0;
  }

  handleAdvance() {
    if (!this.order) return;
    const to = this.shop.advanceOrderStatus(this.order.id);
    if (to) this.ui.notifySuccess(this.transloco.translate('orders.advancedTo', { status: this.transloco.translate('orderStatuses.' + to) }));
  }

  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  fd(v: string) {
    return formatDate(v, this.transloco.getActiveLang());
  }
  fn(v: number) {
    return formatNumber(v, this.transloco.getActiveLang());
  }
}
