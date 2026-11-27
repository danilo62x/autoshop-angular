import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { usePageTitle } from '../../core/page-title';
import { SERVICE_CATEGORIES } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import type { ServiceCategory } from '../../data/types';
import { IconComponent } from '../../components/ui/icon-base.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';

const CATEGORY_ICON: Record<string, string> = {
  revisao: 'clipboard-list',
  freios: 'gauge',
  suspensao: 'car',
  eletrica: 'zap',
  motor: 'cog',
  pneus: 'box',
  arcondicionado: 'droplet',
};

@Component({
  selector: 'app-services-page',
  standalone: true,
  imports: [RouterLink, FormsModule, TranslocoModule, IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="text-center">
        <h1 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('services.title') }}</h1>
        <p class="mt-2 text-muted">{{ t('services.subtitle') }}</p>
      </div>

      <div class="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div class="relative flex-1">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <app-icon name="search" [size]="18" />
          </span>
          <input
            [ngModel]="query()"
            (ngModelChange)="query.set($event)"
            [placeholder]="t('services.searchPlaceholder')"
            class="h-11 w-full rounded-lg border border-themed bg-card-bg pl-10 pr-3 text-sm text-body focus-ring surface-card"
          />
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            (click)="category.set('')"
            [class]="
              'h-10 rounded-lg border px-4 text-sm font-medium transition ' +
              (category() === '' ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300')
            "
          >
            {{ t('common.all') }}
          </button>
          @for (c of categories; track c) {
            <button
              type="button"
              (click)="category.set(c)"
              [class]="
                'h-10 rounded-lg border px-4 text-sm font-medium transition ' +
                (category() === c ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300')
              "
            >
              {{ t('serviceCategories.' + c) }}
            </button>
          }
        </div>
      </div>

      @if (filtered().length === 0) {
        <div class="mt-12">
          <app-empty-state icon="wrench" [title]="t('services.empty')" />
        </div>
      } @else {
        <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (s of filtered(); track s.id) {
            <div class="surface-card flex flex-col gap-3 rounded-2xl border p-6 transition hover:shadow-theme-md">
              <div class="flex items-start justify-between">
                <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <app-icon [name]="catIcon(s.category)" [size]="24" />
                </span>
                <span class="flex items-center gap-1.5 text-xs text-muted">
                  <app-icon name="clock" [size]="14" /> {{ s.estimatedTime }} {{ t('common.minutes') }}
                </span>
              </div>
              <h3 class="font-semibold text-heading">{{ s.name }}</h3>
              <p class="flex-1 text-sm text-muted">{{ s.description }}</p>
              <div class="flex items-center justify-between border-t border-themed pt-3">
                <span class="font-semibold text-brand-600 dark:text-brand-400">{{ fc(s.price) }}</span>
                <a routerLink="/agendar" class="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
                  {{ t('nav.book') }} <app-icon name="arrow-right" [size]="14" />
                </a>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ServicesPageComponent {
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  readonly categories = SERVICE_CATEGORIES;
  readonly query = signal('');
  readonly category = signal<ServiceCategory | ''>('');

  readonly filtered = computed(() => {
    let out = this.shop.services();
    const cat = this.category();
    if (cat) out = out.filter((s) => s.category === cat);
    const q = this.query().trim().toLowerCase();
    if (q) out = out.filter((s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
    return out;
  });

  constructor() {
    usePageTitle('services.title');
  }

  catIcon(c: string) {
    return CATEGORY_ICON[c] ?? 'wrench';
  }
  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
}
