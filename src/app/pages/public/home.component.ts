import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { usePageTitle } from '../../core/page-title';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../../components/ui/icon-base.component';

const CATEGORY_ICON: Record<string, string> = {
  revisao: 'clipboard-list',
  freios: 'gauge',
  suspensao: 'car',
  eletrica: 'zap',
  motor: 'cog',
  pneus: 'box',
  arcondicionado: 'droplet',
};

const WHY = ['why1', 'why2', 'why3', 'why4'] as const;
const WHY_ICONS: Record<string, string> = { why1: 'shield-check', why2: 'clock', why3: 'star', why4: 'wrench' };
const TESTIMONIALS = ['t1', 't2', 't3'] as const;

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <!-- Hero -->
      <section class="relative overflow-hidden">
        <div class="absolute inset-0 -z-10">
          <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&h=900&fit=crop&q=70&auto=format" alt="" class="h-full w-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-b from-gray-950/80 via-gray-950/65 to-gray-950/85"></div>
        </div>
        <div class="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div class="max-w-2xl">
            <span class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-white backdrop-blur">
              <app-icon name="wrench" [size]="14" /> {{ t('home.heroBadge') }}
            </span>
            <h1 class="mt-5 text-4xl font-bold leading-tight text-white sm:text-5xl">{{ t('home.heroTitle') }}</h1>
            <p class="mt-4 text-lg text-gray-200">{{ t('home.heroSubtitle') }}</p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a routerLink="/agendar" class="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-7 text-sm font-semibold text-white transition hover:bg-brand-600">
                <app-icon name="calendar" [size]="18" /> {{ t('home.heroBook') }}
              </a>
              <a routerLink="/servicos" class="inline-flex h-12 items-center gap-2 rounded-xl bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
                {{ t('home.heroServices') }}
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats -->
      <section class="border-b border-themed surface-card">
        <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          @for (s of stats; track s.key) {
            <div class="text-center">
              <p class="text-3xl font-bold text-brand-600 dark:text-brand-400">{{ s.value }}</p>
              <p class="mt-1 text-sm text-muted">{{ t('home.' + s.key) }}</p>
            </div>
          }
        </div>
      </section>

      <!-- Services -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="flex items-end justify-between">
          <div>
            <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.servicesTitle') }}</h2>
            <p class="mt-2 text-muted">{{ t('home.servicesSubtitle') }}</p>
          </div>
          <a routerLink="/servicos" class="hidden items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 sm:flex">
            {{ t('common.viewAll') }} <app-icon name="arrow-right" [size]="16" />
          </a>
        </div>
        <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (s of featured(); track s.id) {
            <div class="surface-card flex flex-col gap-3 rounded-2xl border p-6 transition hover:shadow-theme-md">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="catIcon(s.category)" [size]="24" />
              </span>
              <h3 class="font-semibold text-heading">{{ s.name }}</h3>
              <p class="flex-1 text-sm text-muted">{{ s.description }}</p>
              <div class="flex items-center justify-between border-t border-themed pt-3">
                <span class="text-xs text-muted">{{ t('home.fromPrice') }}</span>
                <span class="font-semibold text-brand-600 dark:text-brand-400">{{ fc(s.price) }}</span>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Why choose -->
      <section class="surface-card border-y border-themed">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div class="text-center">
            <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.whyTitle') }}</h2>
            <p class="mt-2 text-muted">{{ t('home.whySubtitle') }}</p>
          </div>
          <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            @for (w of why; track w) {
              <div class="rounded-2xl border border-themed p-6 text-center">
                <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <app-icon [name]="whyIcon(w)" [size]="26" />
                </span>
                <h3 class="mt-4 font-semibold text-heading">{{ t('home.' + w + 'Title') }}</h3>
                <p class="mt-2 text-sm text-muted">{{ t('home.' + w + 'Text') }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Testimonials -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 class="text-center text-2xl font-bold text-heading sm:text-3xl">{{ t('home.testimonialsTitle') }}</h2>
        <div class="mt-10 grid gap-6 md:grid-cols-3">
          @for (tk of testimonials; track tk; let i = $index) {
            <figure class="surface-card rounded-2xl border p-6">
              <div class="flex gap-0.5 text-warning-500">
                @for (j of [0, 1, 2, 3, 4]; track j) {
                  <app-icon name="star" [size]="16" class="fill-current" />
                }
              </div>
              <blockquote class="mt-4 text-sm text-body">“{{ t('home.' + tk + 'Text') }}”</blockquote>
              <figcaption class="mt-4 flex items-center gap-3">
                <img [src]="testiAvatar(i)" alt="" class="h-10 w-10 rounded-full object-cover" />
                <div>
                  <p class="text-sm font-semibold text-heading">{{ t('home.' + tk + 'Name') }}</p>
                  <p class="text-xs text-muted">{{ t('home.' + tk + 'Car') }}</p>
                </div>
              </figcaption>
            </figure>
          }
        </div>
      </section>

      <!-- Info: hours & address -->
      <section class="surface-card border-y border-themed">
        <div class="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 class="text-2xl font-bold text-heading">{{ t('home.infoTitle') }}</h2>
            <ul class="mt-5 space-y-4">
              @for (i of info; track i.key) {
                <li class="flex items-start gap-3">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <app-icon [name]="i.icon" [size]="18" />
                  </span>
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('contact.' + i.key) }}</p>
                    <p class="text-sm text-muted">{{ t('contact.' + i.key + 'Value') }}</p>
                  </div>
                </li>
              }
            </ul>
          </div>
          <div class="overflow-hidden rounded-2xl border border-themed">
            <img src="https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?w=800&h=500&fit=crop&q=70&auto=format" alt="" class="h-full max-h-72 w-full object-cover" />
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="relative overflow-hidden rounded-3xl bg-brand-500 px-6 py-14 text-center sm:px-12">
          <div class="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10"></div>
          <div class="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10"></div>
          <h2 class="relative text-2xl font-bold text-white sm:text-3xl">{{ t('home.ctaTitle') }}</h2>
          <p class="relative mx-auto mt-3 max-w-xl text-brand-50">{{ t('home.ctaSubtitle') }}</p>
          <a routerLink="/agendar" class="relative mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
            <app-icon name="calendar" [size]="18" /> {{ t('home.ctaButton') }}
          </a>
        </div>
      </section>
    </ng-container>
  `,
})
export class HomePageComponent {
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  readonly why = WHY;
  readonly testimonials = TESTIMONIALS;
  readonly stats = [
    { value: '15k+', key: 'statsOrders' },
    { value: '4.2k+', key: 'statsClients' },
    { value: '18', key: 'statsYears' },
    { value: '4.9', key: 'statsRating' },
  ];
  readonly info = [
    { icon: 'map-pin', key: 'address' },
    { icon: 'clock', key: 'hours' },
    { icon: 'phone', key: 'phone' },
  ];

  constructor() {
    usePageTitle();
  }

  featured() {
    return this.shop.services().slice(0, 6);
  }
  catIcon(c: string) {
    return CATEGORY_ICON[c] ?? 'wrench';
  }
  whyIcon(w: string) {
    return WHY_ICONS[w];
  }
  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  testiAvatar(i: number): string {
    const ids = ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d'];
    return `https://images.unsplash.com/photo-${ids[i % ids.length]}?w=80&h=80&fit=crop&q=70&auto=format`;
  }
}
