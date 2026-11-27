import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { formatDate } from '../../lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import type { Client } from '../../data/types';

@Component({
  selector: 'app-client-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      *transloco="let t"
      type="button"
      (click)="clicked.emit()"
      class="surface-card flex w-full flex-col gap-4 rounded-2xl border p-5 text-left transition hover:shadow-theme-md"
    >
      <div class="flex items-center gap-3">
        <app-avatar [name]="client.name" size="lg" />
        <div class="min-w-0">
          <p class="truncate font-semibold text-heading">{{ client.name }}</p>
          <p class="truncate text-sm text-muted">{{ client.city }}</p>
        </div>
      </div>
      <ul class="space-y-1.5 text-sm text-muted">
        <li class="flex items-center gap-2"><app-icon name="mail" [size]="14" /> <span class="truncate">{{ client.email }}</span></li>
        <li class="flex items-center gap-2"><app-icon name="phone" [size]="14" /> {{ client.phone }}</li>
      </ul>
      <div class="flex items-center justify-between border-t border-themed pt-3 text-xs text-muted">
        @if (vehicleCount != null) {
          <span class="flex items-center gap-1.5"><app-icon name="car" [size]="14" /> {{ t('clients.vehicleCount', { count: vehicleCount }) }}</span>
        }
        <span>{{ t('clients.since', { date: fd(client.since) }) }}</span>
      </div>
    </button>
  `,
})
export class ClientCardComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) client!: Client;
  @Input() vehicleCount?: number;
  @Output() clicked = new EventEmitter<void>();

  fd(v: string) {
    return formatDate(v, this.transloco.getActiveLang());
  }
}
