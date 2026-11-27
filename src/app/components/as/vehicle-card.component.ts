import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { formatNumber } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';
import { PlateBadgeComponent } from './plate-badge.component';
import type { Vehicle } from '../../data/types';

@Component({
  selector: 'app-vehicle-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent, PlateBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      *transloco="let t"
      type="button"
      (click)="clicked.emit()"
      class="surface-card flex w-full flex-col gap-3 rounded-2xl border p-5 text-left transition hover:shadow-theme-md"
    >
      <div class="flex items-start justify-between gap-3">
        <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <app-icon name="car" [size]="24" />
        </span>
        <app-plate-badge [plate]="vehicle.plate" size="sm" />
      </div>
      <div>
        <p class="font-semibold text-heading">{{ vehicle.brand }} {{ vehicle.model }}</p>
        <p class="text-sm text-muted">{{ vehicle.year }} · {{ vehicle.color }}</p>
      </div>
      <div class="flex items-center justify-between border-t border-themed pt-3 text-xs text-muted">
        <span class="flex items-center gap-1.5">
          <app-icon name="gauge" [size]="14" /> {{ fn(vehicle.km) }} km
        </span>
        @if (clientName) {
          <span class="flex items-center gap-1.5 truncate">
            <app-icon name="user" [size]="14" /> {{ clientName }}
          </span>
        }
      </div>
      <span class="mt-1 text-xs font-medium text-brand-600 dark:text-brand-400">{{ t('vehicles.viewHistory') }}</span>
    </button>
  `,
})
export class VehicleCardComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) vehicle!: Vehicle;
  @Input() clientName?: string;
  @Output() clicked = new EventEmitter<void>();

  fn(v: number) {
    return formatNumber(v, this.transloco.getActiveLang());
  }
}
