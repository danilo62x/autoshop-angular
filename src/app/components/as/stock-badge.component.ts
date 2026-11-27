import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Part } from '../../data/types';

/** Stock pill that highlights out-of-stock / low-stock parts. */
@Component({
  selector: 'app-stock-badge',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span *transloco="let t" [class]="'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ' + cls()">
      <span [class]="'h-1.5 w-1.5 rounded-full ' + dotCls()"></span>
      {{ part.stock }} · {{ out() ? t('parts.outOfStock') : low() ? t('parts.low') : t('parts.ok') }}
    </span>
  `,
})
export class StockBadgeComponent {
  @Input({ required: true }) part!: Part;

  out() {
    return this.part.stock === 0;
  }
  low() {
    return !this.out() && this.part.stock <= this.part.minStock;
  }
  cls() {
    return this.out()
      ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
      : this.low()
        ? 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500'
        : 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
  }
  dotCls() {
    return this.out() ? 'bg-error-500' : this.low() ? 'bg-warning-500' : 'bg-success-500';
  }
}
