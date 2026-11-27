import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { formatTime } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';
import { PlateBadgeComponent } from './plate-badge.component';
import type { Appointment, Client, Service, Vehicle } from '../../data/types';

const STATUS_CLS: Record<Appointment['status'], string> = {
  agendado: 'border-brand-500 bg-brand-50 dark:bg-brand-500/10',
  em_andamento: 'border-warning-400 bg-warning-50 dark:bg-warning-500/10',
  concluido: 'border-success-400 bg-success-50 dark:bg-success-500/10',
  cancelado: 'border-error-400 bg-error-50 opacity-60 dark:bg-error-500/10',
};

@Component({
  selector: 'app-appointment-row',
  standalone: true,
  imports: [TranslocoModule, IconComponent, PlateBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" [class]="'rounded-xl border-l-4 p-3 ' + statusCls()">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="text-sm font-semibold text-heading">
            {{ ft(appointment.datetime) }} · {{ service?.name }}
          </p>
          <p class="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
            @if (vehicle) { <app-plate-badge [plate]="vehicle.plate" size="sm" /> }
            <span class="truncate">{{ client?.name }}</span>
          </p>
        </div>
      </div>
      @if (canStart() || (showCancel && appointment.status !== 'cancelado' && appointment.status !== 'concluido')) {
        <div class="mt-2.5 flex flex-wrap gap-1.5">
          @if (canStart()) {
            <button
              type="button"
              (click)="start.emit()"
              class="flex items-center gap-1.5 rounded-md bg-brand-500 px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-600"
            >
              <app-icon name="wrench" [size]="12" /> {{ t('agenda.startOrder') }}
            </button>
          }
          @if (showCancel && appointment.status !== 'cancelado' && appointment.status !== 'concluido') {
            <button
              type="button"
              (click)="cancel.emit()"
              class="rounded-md border border-error-300 px-2.5 py-1 text-xs font-medium text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
            >
              {{ t('agenda.cancel') }}
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class AppointmentRowComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) appointment!: Appointment;
  @Input() vehicle?: Vehicle;
  @Input() client?: Client;
  @Input() service?: Service;
  @Input() showCancel = false;
  @Output() start = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  statusCls() {
    return STATUS_CLS[this.appointment.status];
  }
  canStart() {
    return this.appointment.status === 'agendado';
  }
  ft(v: string) {
    return formatTime(v, this.transloco.getActiveLang());
  }
}
