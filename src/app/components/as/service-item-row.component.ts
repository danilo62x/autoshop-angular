import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';
import type { OrderItemType } from '../../data/types';

/** A single order line item (service or part) with its line subtotal. */
@Component({
  selector: 'app-service-item-row',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="flex items-center gap-3 rounded-lg border border-themed px-3 py-2.5">
      <span
        [class]="
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ' +
          (type === 'service'
            ? 'bg-brand-50 text-brand-500 dark:bg-brand-500/15'
            : 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15')
        "
      >
        <app-icon [name]="type === 'service' ? 'wrench' : 'box'" [size]="15" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-heading">{{ name }}</p>
        <p class="text-xs text-muted">
          {{ qty }} × {{ fc(price) }} · {{ t('orders.itemType.' + type) }}
        </p>
      </div>
      <span class="text-sm font-semibold text-heading">{{ fc(price * qty) }}</span>
      @if (removable) {
        <button
          type="button"
          (click)="remove.emit()"
          class="rounded-md p-1 text-muted transition hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10"
          [attr.aria-label]="t('common.delete')"
        >
          <app-icon name="trash" [size]="15" />
        </button>
      }
    </div>
  `,
})
export class ServiceItemRowComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) type!: OrderItemType;
  @Input({ required: true }) name!: string;
  @Input({ required: true }) price!: number;
  @Input({ required: true }) qty!: number;
  /** when true, renders a remove button */
  @Input() removable = false;
  @Output() remove = new EventEmitter<void>();

  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
}
