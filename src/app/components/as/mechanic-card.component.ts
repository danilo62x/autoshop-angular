import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import type { Mechanic } from '../../data/types';

@Component({
  selector: 'app-mechanic-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="surface-card flex items-center gap-4 rounded-2xl border p-5">
      <app-avatar [src]="mechanic.avatar" [name]="mechanic.name" size="lg" />
      <div class="min-w-0 flex-1">
        <p class="truncate font-semibold text-heading">{{ mechanic.name }}</p>
        <p class="text-sm text-brand-600 dark:text-brand-400">{{ t('specialties.' + mechanic.specialty) }}</p>
        <div class="mt-1.5 flex items-center gap-4 text-xs text-muted">
          <span class="flex items-center gap-1.5"><app-icon name="check-circle" [size]="13" /> {{ mechanic.completedOrders }}</span>
          @if (openOrders != null) {
            <span class="flex items-center gap-1.5"><app-icon name="clipboard-list" [size]="13" /> {{ t('mechanics.openOrders', { count: openOrders }) }}</span>
          }
        </div>
      </div>
    </div>
  `,
})
export class MechanicCardComponent {
  @Input({ required: true }) mechanic!: Mechanic;
  /** count of currently open orders assigned to this mechanic */
  @Input() openOrders?: number;
}
