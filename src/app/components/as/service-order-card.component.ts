import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { formatCurrency, formatDate } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';
import { StatusPillComponent } from './status-pill.component';
import type { Client, Mechanic, ServiceOrder, Vehicle } from '../../data/types';

/** Compact card used by the optional kanban-style board on the orders page. */
@Component({
  selector: 'app-service-order-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      *transloco="let t"
      type="button"
      (click)="clicked.emit()"
      class="surface-card flex w-full flex-col gap-2 rounded-xl border p-3.5 text-left transition hover:shadow-theme-md"
    >
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-muted">{{ order.code }}</span>
        <app-status-pill [status]="order.status" />
      </div>
      <p class="text-sm font-semibold text-heading">{{ vehicle ? vehicle.brand + ' ' + vehicle.model : '—' }}</p>
      <p class="truncate text-xs text-muted">{{ client?.name ?? '—' }}</p>
      <div class="mt-1 flex items-center justify-between border-t border-themed pt-2 text-xs text-muted">
        <span class="flex items-center gap-1.5"><app-icon name="user" [size]="12" /> {{ mechanic?.name ?? '—' }}</span>
        <span class="font-semibold text-heading">{{ fc(order.total) }}</span>
      </div>
      <p class="text-[11px] text-muted">{{ t('orders.due', { date: fd(order.dueAt) }) }}</p>
    </button>
  `,
})
export class ServiceOrderCardComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) order!: ServiceOrder;
  @Input() vehicle?: Vehicle;
  @Input() client?: Client;
  @Input() mechanic?: Mechanic;
  @Output() clicked = new EventEmitter<void>();

  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  fd(v: string) {
    return formatDate(v, this.transloco.getActiveLang());
  }
}
