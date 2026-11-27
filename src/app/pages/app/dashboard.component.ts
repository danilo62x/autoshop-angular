import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { AuthService } from '../../core/services/auth.service';
import { ShopService } from '../../core/services/shop.service';
import { usePageTitle } from '../../core/page-title';
import { REVENUE_SERIES } from '../../data/mock';
import { clientById, computeMetrics, isOpenOrder, lowStock, topServices, vehicleById } from '../../data/query';
import { formatCurrency, formatDate } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { KpiCardComponent } from '../../components/as/kpi-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { StatusPillComponent } from '../../components/as/status-pill.component';
import { StockBadgeComponent } from '../../components/as/stock-badge.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    KpiCardComponent,
    ApexChartComponent,
    StatusPillComponent,
    StockBadgeComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.kpis.openOrders')" [value]="metrics().openOrders" icon="clipboard-list" accent="brand" trend="up" trendValue="4%" />
        <app-kpi-card [title]="t('dashboard.kpis.revenue')" [value]="fc(metrics().revenue)" icon="dollar" accent="success" trend="up" trendValue="9%" />
        <app-kpi-card [title]="t('dashboard.kpis.avgTicket')" [value]="fc(metrics().avgTicket)" icon="trending-up" accent="info" />
        <app-kpi-card [title]="t('dashboard.kpis.todayOrders')" [value]="metrics().todayOrders" icon="calendar" accent="warning" [hint]="t('dashboard.kpis.lowStockHint', { count: metrics().lowStockParts })" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.revenueTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="area" [height]="300" [series]="revenueSeriesData(t)" [options]="areaOptions()" />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.topServicesTitle') }}</h3>
          <div class="mt-4">
            @if (top().length > 0) {
              <app-apex-chart type="donut" [height]="300" [series]="donutSeries()" [options]="donutOptions()" />
            } @else {
              <p class="py-12 text-center text-sm text-muted">{{ t('common.noResults') }}</p>
            }
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentOrdersTitle') }}</h3>
            <a routerLink="/app/ordens" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          @if (recent().length === 0) {
            <p class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noOrders') }}</p>
          } @else {
            <ul class="mt-4 divide-y divide-themed">
              @for (o of recent(); track o.id) {
                <li class="flex items-center gap-3 py-3">
                  <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <app-icon name="clipboard-list" [size]="18" />
                  </span>
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-medium text-heading">{{ o.code }} · {{ vehicleLabel(o.vehicleId) }}</p>
                    <p class="truncate text-xs text-muted">{{ clientName(o.clientId) }} · {{ t('orders.due', { date: fd(o.dueAt) }) }}</p>
                  </div>
                  <span class="hidden text-sm font-semibold text-heading sm:block">{{ fc(o.total) }}</span>
                  <app-status-pill [status]="o.status" />
                </li>
              }
            </ul>
          }
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.lowStockTitle') }}</h3>
            <a routerLink="/app/pecas" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          @if (low().length === 0) {
            <p class="mt-6 text-center text-sm text-muted">{{ t('dashboard.stockOk') }}</p>
          } @else {
            <ul class="mt-4 space-y-3">
              @for (p of low(); track p.id) {
                <li class="flex items-center gap-3">
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-medium text-heading">{{ p.name }}</p>
                    <p class="text-xs text-muted">{{ p.code }} · {{ p.supplier }}</p>
                  </div>
                  <app-stock-badge [part]="p" />
                </li>
              }
            </ul>
          }
        </div>
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  auth = inject(AuthService);
  private shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  readonly series = REVENUE_SERIES;

  readonly metrics = computed(() => computeMetrics(this.shop.serviceOrders(), this.shop.parts()));
  readonly top = computed(() => topServices(this.shop.serviceOrders(), this.shop.services(), 5));
  readonly recent = computed(() => this.shop.serviceOrders().filter(isOpenOrder).slice(0, 6));
  readonly low = computed(() => lowStock(this.shop.parts()).slice(0, 5));
  readonly donutSeries = computed(() => this.top().map((x) => x.count));

  constructor() {
    usePageTitle('dashboard.title');
  }

  private lang() {
    return this.transloco.getActiveLang();
  }

  revenueSeriesData(t: (key: string) => string) {
    return [{ name: t('dashboard.legendRevenue'), data: this.series.map((p) => p.revenue) }];
  }

  areaOptions(): ApexOptions {
    return {
      chart: { type: 'area' },
      xaxis: { categories: this.series.map((p) => p.date.slice(5)), labels: { rotate: 0 } },
      yaxis: { labels: { formatter: (v: number) => formatCurrency(v, this.lang()) } },
      fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
      stroke: { curve: 'smooth', width: 3 },
      colors: ['#465fff'],
    };
  }

  donutOptions(): ApexOptions {
    return {
      labels: this.top().map((x) => x.service.name),
      legend: { position: 'bottom' },
      dataLabels: { enabled: true },
      plotOptions: { pie: { donut: { size: '62%' } } },
    };
  }

  vehicleLabel(id: number) {
    const v = vehicleById(this.shop.vehicles(), id);
    return v ? `${v.brand} ${v.model}` : '—';
  }
  clientName(id: number) {
    return clientById(this.shop.clients(), id)?.name ?? '';
  }
  fc(v: number) {
    return formatCurrency(v, this.lang());
  }
  fd(v: string) {
    return formatDate(v, this.lang());
  }
}
