import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { appointmentsForDay, clientById, serviceById, vehicleById, ymd } from '../../data/query';
import type { Appointment } from '../../data/types';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { AppointmentRowComponent } from '../../components/as/appointment-row.component';

const HOURS = Array.from({ length: 11 }, (_, i) => i + 8); // 08:00–18:00

function addDays(d: Date, n: number) {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

@Component({
  selector: 'app-agenda-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, IconComponent, AppointmentRowComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('agenda.title')" [subtitle]="t('agenda.subtitle')" />

      <!-- Toolbar -->
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button type="button" (click)="advance(-1)" class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            <app-icon name="chevron-left" [size]="16" />
          </button>
          <button type="button" (click)="goToday()" class="h-9 rounded-lg border border-themed px-3 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('agenda.today') }}
          </button>
          <button type="button" (click)="advance(1)" class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            <app-icon name="chevron-right" [size]="16" />
          </button>
          <span class="ml-2 text-sm font-medium text-heading">{{ rangeLabel() }}</span>
        </div>
        <div class="flex items-center rounded-lg border border-themed p-1">
          <button type="button" (click)="view.set('day')" [class]="'flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium ' + (view() === 'day' ? 'bg-brand-500 text-white' : 'text-body')">
            <app-icon name="calendar" [size]="15" /> {{ t('agenda.dayView') }}
          </button>
          <button type="button" (click)="view.set('week')" [class]="'flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium ' + (view() === 'week' ? 'bg-brand-500 text-white' : 'text-body')">
            <app-icon name="grid" [size]="15" /> {{ t('agenda.weekView') }}
          </button>
        </div>
      </div>

      @if (view() === 'day') {
        <div class="grid gap-5 lg:grid-cols-[1fr_360px]">
          <!-- Hour rail -->
          <div class="surface-card overflow-hidden rounded-2xl border">
            @for (h of hours; track h) {
              <div class="flex items-start gap-3 border-b border-themed px-4 py-3 last:border-0">
                <span class="w-12 shrink-0 pt-0.5 text-xs font-medium text-muted">{{ pad(h) }}:00</span>
                <div class="flex-1 space-y-1.5">
                  @if (apptsForHour(h).length === 0) {
                    <div class="flex h-8 items-center rounded-lg border border-dashed border-themed px-2 text-xs text-muted">—</div>
                  } @else {
                    @for (a of apptsForHour(h); track a.id) {
                      <app-appointment-row
                        [appointment]="a"
                        [vehicle]="vehicle(a.vehicleId)"
                        [client]="client(a.clientId)"
                        [service]="service(a.serviceId)"
                        [showCancel]="true"
                        (start)="handleStart(a)"
                        (cancel)="handleCancel(a)"
                      />
                    }
                  }
                </div>
              </div>
            }
          </div>

          <!-- Day summary list -->
          <div class="surface-card rounded-2xl border p-5">
            <h3 class="text-base font-semibold text-heading">{{ t('agenda.dayList') }}</h3>
            <div class="mt-4 space-y-3">
              @if (dayAppts().length === 0) {
                <p class="py-6 text-center text-sm text-muted">{{ t('agenda.empty') }}</p>
              } @else {
                @for (a of dayAppts(); track a.id) {
                  <app-appointment-row
                    [appointment]="a"
                    [vehicle]="vehicle(a.vehicleId)"
                    [client]="client(a.clientId)"
                    [service]="service(a.serviceId)"
                    [showCancel]="true"
                    (start)="handleStart(a)"
                    (cancel)="handleCancel(a)"
                  />
                }
              }
            </div>
          </div>
        </div>
      } @else {
        <div class="surface-card overflow-x-auto rounded-2xl border">
          <div class="grid min-w-[820px] grid-cols-7">
            @for (d of weekDays(); track d.getTime()) {
              <div class="border-r border-themed last:border-r-0">
                <div [class]="'border-b border-themed px-2 py-3 text-center ' + (isToday(d) ? 'bg-brand-50 dark:bg-brand-500/10' : '')">
                  <p class="text-xs font-medium text-muted">{{ weekdays()[d.getDay()] }}</p>
                  <p [class]="'text-lg font-bold ' + (isToday(d) ? 'text-brand-600 dark:text-brand-400' : 'text-heading')">{{ d.getDate() }}</p>
                </div>
                <div class="min-h-[340px] space-y-1.5 p-2">
                  @if (apptsForDay(d).length === 0) {
                    <p class="pt-6 text-center text-xs text-muted">—</p>
                  } @else {
                    @for (a of apptsForDay(d); track a.id) {
                      <app-appointment-row
                        [appointment]="a"
                        [vehicle]="vehicle(a.vehicleId)"
                        [client]="client(a.clientId)"
                        [service]="service(a.serviceId)"
                        [showCancel]="true"
                        (start)="handleStart(a)"
                        (cancel)="handleCancel(a)"
                      />
                    }
                  }
                </div>
              </div>
            }
          </div>
        </div>
      }
    </ng-container>
  `,
})
export class AgendaPageComponent {
  private shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly hours = HOURS;
  readonly view = signal<'day' | 'week'>('day');
  readonly cursor = signal(new Date());

  readonly dayAppts = computed(() => appointmentsForDay(this.shop.appointments(), ymd(this.cursor())));

  readonly weekDays = computed(() => {
    const start = new Date(this.cursor());
    const diff = (start.getDay() + 6) % 7; // Monday start
    start.setDate(start.getDate() - diff);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  });

  constructor() {
    usePageTitle('agenda.title');
  }

  weekdays() {
    return this.transloco.translate('calendar.weekdays') as unknown as string[];
  }

  advance(n: number) {
    this.cursor.update((c) => addDays(c, this.view() === 'day' ? n : n * 7));
  }
  goToday() {
    this.cursor.set(new Date());
  }

  rangeLabel() {
    const lang = this.transloco.getActiveLang();
    if (this.view() === 'day') {
      return this.cursor().toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' });
    }
    const wd = this.weekDays();
    return `${wd[0].toLocaleDateString(lang, { day: 'numeric', month: 'short' })} – ${wd[6].toLocaleDateString(lang, { day: 'numeric', month: 'short' })}`;
  }

  apptsForHour(h: number): Appointment[] {
    return this.dayAppts().filter((a) => new Date(a.datetime).getHours() === h);
  }
  apptsForDay(d: Date): Appointment[] {
    return appointmentsForDay(this.shop.appointments(), ymd(d));
  }
  isToday(d: Date) {
    return ymd(d) === ymd(new Date());
  }
  pad(h: number) {
    return String(h).padStart(2, '0');
  }

  handleStart(a: Appointment) {
    this.shop.startOrderFromAppointment(a.id);
    this.ui.notifySuccess(this.transloco.translate('agenda.orderStarted'));
  }
  handleCancel(a: Appointment) {
    this.shop.setAppointmentStatus(a.id, 'cancelado');
    this.ui.notifySuccess(this.transloco.translate('agenda.cancelled'));
  }

  vehicle(id: number) {
    return vehicleById(this.shop.vehicles(), id);
  }
  client(id: number) {
    return clientById(this.shop.clients(), id);
  }
  service(id: number) {
    return serviceById(this.shop.services(), id);
  }
}
