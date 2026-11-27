import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { BookingService } from '../../core/services/booking.service';
import { UiService } from '../../core/services/ui.service';
import { usePageTitle } from '../../core/page-title';
import { serviceById, ymd } from '../../data/query';
import { formatCurrency, formatDate } from '../../lib/format';
import { IconComponent } from '../../components/ui/icon-base.component';

const STEPS = ['stepService', 'stepWhen', 'stepDetails', 'stepDone'] as const;
const SLOTS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

@Component({
  selector: 'app-booking-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="text-center">
        <h1 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('booking.title') }}</h1>
        <p class="mt-2 text-muted">{{ t('booking.subtitle') }}</p>
      </div>

      <!-- Stepper -->
      <ol class="mt-8 flex items-center justify-center gap-2 sm:gap-4">
        @for (s of steps; track s; let i = $index) {
          <li class="flex items-center gap-2">
            <span
              [class]="
                'flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ' +
                (i <= booking.step() ? 'bg-brand-500 text-white' : 'bg-gray-100 text-muted dark:bg-gray-800')
              "
            >
              @if (i < booking.step()) { <app-icon name="check" [size]="16" /> } @else { {{ i + 1 }} }
            </span>
            @if (i < steps.length - 1) {
              <span [class]="'h-0.5 w-6 sm:w-12 ' + (i < booking.step() ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700')"></span>
            }
          </li>
        }
      </ol>

      <div class="surface-card mt-8 rounded-2xl border p-6 sm:p-8">
        @if (booking.step() === 0) {
          <div class="space-y-3">
            <h2 class="text-lg font-semibold text-heading">{{ t('booking.chooseService') }}</h2>
            <div class="grid gap-3 sm:grid-cols-2">
              @for (s of shop.services(); track s.id) {
                <button
                  type="button"
                  (click)="booking.setService(s.id)"
                  [class]="
                    'flex items-center justify-between rounded-xl border p-4 text-left transition ' +
                    (booking.serviceId() === s.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:border-brand-300')
                  "
                >
                  <div>
                    <p class="text-sm font-medium text-heading">{{ s.name }}</p>
                    <p class="text-xs text-muted">{{ s.estimatedTime }} {{ t('common.minutes') }}</p>
                  </div>
                  <span class="text-sm font-semibold text-brand-600 dark:text-brand-400">{{ fc(s.price) }}</span>
                </button>
              }
            </div>
          </div>
        }

        @if (booking.step() === 1) {
          <div class="space-y-5">
            <div>
              <h2 class="text-lg font-semibold text-heading">{{ t('booking.chooseDate') }}</h2>
              <div class="mt-3 flex flex-wrap gap-2">
                @for (d of days(); track d.key) {
                  <button
                    type="button"
                    (click)="booking.setDate(d.key)"
                    [class]="
                      'rounded-lg border px-3 py-2 text-xs font-medium transition ' +
                      (booking.date() === d.key ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300')
                    "
                  >
                    {{ d.label }}
                  </button>
                }
              </div>
            </div>
            <div>
              <h2 class="text-lg font-semibold text-heading">{{ t('booking.chooseTime') }}</h2>
              <div class="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                @for (s of slots; track s) {
                  <button
                    type="button"
                    [disabled]="!booking.date()"
                    (click)="booking.setTime(s)"
                    [class]="
                      'rounded-lg border py-2 text-sm font-medium transition disabled:opacity-40 ' +
                      (booking.time() === s ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300')
                    "
                  >
                    {{ s }}
                  </button>
                }
              </div>
            </div>
          </div>
        }

        @if (booking.step() === 2) {
          <div class="space-y-4">
            <h2 class="text-lg font-semibold text-heading">{{ t('booking.yourData') }}</h2>
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="space-y-1.5">
                <span class="block text-sm font-medium text-heading">{{ t('booking.name') }}</span>
                <input [class]="inputCls" [ngModel]="booking.contact().name" (ngModelChange)="booking.setContact({ name: $event })" />
              </label>
              <label class="space-y-1.5">
                <span class="block text-sm font-medium text-heading">{{ t('booking.phone') }}</span>
                <input [class]="inputCls" [ngModel]="booking.contact().phone" (ngModelChange)="booking.setContact({ phone: $event })" />
              </label>
              <label class="space-y-1.5">
                <span class="block text-sm font-medium text-heading">{{ t('booking.plate') }}</span>
                <input [class]="inputCls" [ngModel]="booking.contact().plate" (ngModelChange)="booking.setContact({ plate: $event })" placeholder="ABC1D23" />
              </label>
              <label class="space-y-1.5">
                <span class="block text-sm font-medium text-heading">{{ t('booking.vehicle') }}</span>
                <input [class]="inputCls" [ngModel]="booking.contact().vehicle" (ngModelChange)="booking.setContact({ vehicle: $event })" [placeholder]="t('booking.vehiclePlaceholder')" />
              </label>
            </div>
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('booking.notes') }}</span>
              <textarea rows="3" class="w-full rounded-lg border border-themed bg-card-bg px-3.5 py-2.5 text-sm text-body focus-ring surface-card" [ngModel]="booking.contact().notes" (ngModelChange)="booking.setContact({ notes: $event })"></textarea>
            </label>
          </div>
        }

        @if (booking.step() === 3) {
          <div class="py-6 text-center">
            <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
              <app-icon name="check-circle" [size]="32" />
            </span>
            <h2 class="mt-5 text-xl font-bold text-heading">{{ t('booking.doneTitle') }}</h2>
            <p class="mt-2 text-muted">{{ t('booking.doneSubtitle') }}</p>
            <div class="mx-auto mt-6 max-w-sm space-y-2 rounded-xl border border-themed p-4 text-left text-sm">
              <div class="flex justify-between"><span class="text-muted">{{ t('booking.summaryService') }}</span><span class="font-medium text-heading">{{ service()?.name }}</span></div>
              <div class="flex justify-between"><span class="text-muted">{{ t('booking.summaryWhen') }}</span><span class="font-medium text-heading">{{ booking.date() ? fd(booking.date()!) : '' }} · {{ booking.time() }}</span></div>
              <div class="flex justify-between"><span class="text-muted">{{ t('booking.summaryPrice') }}</span><span class="font-semibold text-brand-600 dark:text-brand-400">{{ service() ? fc(service()!.price) : '' }}</span></div>
            </div>
            <button type="button" (click)="booking.reset()" class="mt-6 rounded-lg border border-themed px-5 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
              {{ t('booking.newBooking') }}
            </button>
          </div>
        }

        <!-- Wizard controls -->
        @if (booking.step() < 3) {
          <div class="mt-8 flex items-center justify-between border-t border-themed pt-5">
            <button
              type="button"
              (click)="booking.back()"
              [disabled]="booking.step() === 0"
              class="rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
            >
              {{ t('common.back') }}
            </button>
            @if (booking.step() < 2) {
              <button
                type="button"
                (click)="booking.next()"
                [disabled]="!canContinue()"
                class="rounded-lg bg-brand-500 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
              >
                {{ t('common.continue') }}
              </button>
            } @else {
              <button
                type="button"
                (click)="confirm()"
                [disabled]="!canContinue()"
                class="rounded-lg bg-brand-500 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
              >
                {{ t('booking.confirm') }}
              </button>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class BookingPageComponent {
  shop = inject(ShopService);
  booking = inject(BookingService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly steps = STEPS;
  readonly slots = SLOTS;
  readonly inputCls = 'h-11 w-full rounded-lg border border-themed bg-card-bg px-3.5 text-sm text-body focus-ring surface-card';

  readonly service = computed(() => {
    const id = this.booking.serviceId();
    return id ? serviceById(this.shop.services(), id) : undefined;
  });

  constructor() {
    usePageTitle('booking.title');
  }

  days() {
    const lang = this.transloco.getActiveLang();
    const out: { key: string; label: string }[] = [];
    const now = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      out.push({ key: ymd(d), label: d.toLocaleDateString(lang, { weekday: 'short', day: 'numeric', month: 'short' }) });
    }
    return out;
  }

  canContinue() {
    const step = this.booking.step();
    if (step === 0) return !!this.booking.serviceId();
    if (step === 1) return !!this.booking.date() && !!this.booking.time();
    if (step === 2) return !!this.booking.contact().name && !!this.booking.contact().phone;
    return true;
  }

  confirm() {
    const serviceId = this.booking.serviceId();
    const date = this.booking.date();
    const time = this.booking.time();
    if (!serviceId || !date || !time) return;
    const [h, m] = time.split(':').map(Number);
    const dt = new Date(date);
    dt.setHours(h, m, 0, 0);
    const contact = this.booking.contact();
    const matched = this.shop
      .vehicles()
      .find((v) => v.plate.toLowerCase() === contact.plate.replace(/[^a-z0-9]/gi, '').toLowerCase());
    this.shop.bookAppointment({
      vehicleId: matched?.id ?? this.shop.vehicles()[0]?.id ?? 0,
      serviceId,
      mechanicId: this.shop.mechanics()[0]?.id ?? 0,
      datetime: dt.toISOString(),
      notes: `${contact.vehicle} · ${contact.notes}`.trim(),
    });
    this.ui.notifySuccess(this.transloco.translate('booking.confirmed'));
    this.booking.next();
  }

  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  fd(v: string) {
    return formatDate(v, this.transloco.getActiveLang());
  }
}
