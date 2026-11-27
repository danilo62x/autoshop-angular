import { ChangeDetectionStrategy, Component, computed, inject, viewChild, TemplateRef } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { ORDER_STATUSES, clientById, filterOrders, mechanicById, vehicleById } from '../../data/query';
import { formatCurrency, formatDate } from '../../lib/format';
import type { OrderStatus, ServiceOrder } from '../../data/types';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { FilterBarComponent } from '../../components/ui/filter-bar.component';
import { FilterSelectComponent } from '../../components/ui/filter-select.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { StatusPillComponent } from '../../components/as/status-pill.component';
import { PlateBadgeComponent } from '../../components/as/plate-badge.component';
import { OrderModalComponent } from '../../components/as/order-modal.component';
import { OrderDrawerComponent } from '../../components/as/order-drawer.component';
import { signal } from '@angular/core';

@Component({
  selector: 'app-service-orders-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    FilterBarComponent,
    FilterSelectComponent,
    EmptyStateComponent,
    IconComponent,
    StatusPillComponent,
    PlateBadgeComponent,
    OrderModalComponent,
    OrderDrawerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('orders.title')" [subtitle]="t('orders.subtitle')" [hasAction]="true">
        <button
          type="button"
          (click)="openNew()"
          class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="plus" [size]="18" /> {{ t('orders.new') }}
        </button>
      </app-page-header>

      <app-filter-bar
        [search]="shop.orderFilters().query"
        (searchChange)="shop.setOrderFilters({ query: $event })"
        [searchPlaceholder]="t('orders.searchPlaceholder')"
      >
        <app-filter-select [value]="shop.orderFilters().status" (valueChange)="shop.setOrderFilters({ status: $any($event) })" [label]="t('orders.columns.status')">
          <option value="">{{ t('common.all') }}</option>
          @for (s of statuses; track s) {
            <option [value]="s">{{ t('orderStatuses.' + s) }}</option>
          }
        </app-filter-select>
        <app-filter-select [value]="mechanicValue()" (valueChange)="shop.setOrderFilters({ mechanicId: $event ? +$event : null })" [label]="t('orders.columns.mechanic')">
          <option value="">{{ t('common.all') }}</option>
          @for (m of shop.mechanics(); track m.id) {
            <option [value]="m.id">{{ m.name }}</option>
          }
        </app-filter-select>
        <app-filter-select [value]="daysValue()" (valueChange)="shop.setOrderFilters({ days: +$event })" [label]="t('orders.period')">
          <option value="0">{{ t('orders.allTime') }}</option>
          <option value="7">{{ t('orders.last7') }}</option>
          <option value="30">{{ t('orders.last30') }}</option>
        </app-filter-select>
      </app-filter-bar>

      @if (filtered().length > 0) {
        <app-data-table [columns]="columns()" [data]="filtered()" [pageSize]="10" [searchable]="false" />
      } @else {
        <div class="surface-card rounded-xl border">
          <app-empty-state icon="clipboard-list" [title]="t('orders.empty')" [description]="t('orders.emptyDesc')" />
        </div>
      }

      <app-order-modal [open]="modalOpen()" [order]="editing()" (closeModal)="modalOpen.set(false)" />
      <app-order-drawer [order]="liveDetail()" (closed)="detail.set(null)" (edit)="openEdit($event)" />
    </div>

    <!-- Cell templates -->
    <ng-template #codeCell let-o>
      <div class="flex items-center gap-3">
        @if (vehicle(o.vehicleId)) { <app-plate-badge [plate]="vehicle(o.vehicleId)!.plate" size="sm" /> }
        <div>
          <p class="font-medium text-heading">{{ o.code }}</p>
          <p class="text-xs text-muted">{{ vehicle(o.vehicleId) ? vehicle(o.vehicleId)!.brand + ' ' + vehicle(o.vehicleId)!.model : '—' }}</p>
        </div>
      </div>
    </ng-template>
    <ng-template #clientCell let-o><span class="text-body">{{ clientName(o.clientId) }}</span></ng-template>
    <ng-template #mechanicCell let-o><span class="text-muted">{{ mechanicName(o.mechanicId) }}</span></ng-template>
    <ng-template #statusCell let-o><app-status-pill [status]="o.status" /></ng-template>
    <ng-template #dueCell let-o><span class="text-muted">{{ fd(o.dueAt) }}</span></ng-template>
    <ng-template #totalCell let-o><span class="font-semibold text-heading">{{ fc(o.total) }}</span></ng-template>
    <ng-template #actionsCell let-o>
      <div class="flex items-center justify-end gap-1">
        <button type="button" (click)="detail.set(o)" class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600" [title]="tr('orders.viewDetail')">
          <app-icon name="eye" [size]="15" />
        </button>
        <button type="button" (click)="openEdit(o)" class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600" [title]="tr('common.edit')">
          <app-icon name="edit" [size]="15" />
        </button>
      </div>
    </ng-template>
  `,
})
export class ServiceOrdersPageComponent {
  shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  readonly statuses = ORDER_STATUSES;

  readonly codeCell = viewChild.required<TemplateRef<{ $implicit: ServiceOrder }>>('codeCell');
  readonly clientCell = viewChild.required<TemplateRef<{ $implicit: ServiceOrder }>>('clientCell');
  readonly mechanicCell = viewChild.required<TemplateRef<{ $implicit: ServiceOrder }>>('mechanicCell');
  readonly statusCell = viewChild.required<TemplateRef<{ $implicit: ServiceOrder }>>('statusCell');
  readonly dueCell = viewChild.required<TemplateRef<{ $implicit: ServiceOrder }>>('dueCell');
  readonly totalCell = viewChild.required<TemplateRef<{ $implicit: ServiceOrder }>>('totalCell');
  readonly actionsCell = viewChild.required<TemplateRef<{ $implicit: ServiceOrder }>>('actionsCell');

  readonly modalOpen = signal(false);
  readonly editing = signal<ServiceOrder | null>(null);
  readonly detail = signal<ServiceOrder | null>(null);

  readonly filtered = computed(() =>
    filterOrders(this.shop.serviceOrders(), this.shop.vehicles(), this.shop.clients(), this.shop.orderFilters())
  );

  // Keep the open drawer reflecting live store updates (after advancing status).
  readonly liveDetail = computed(() => {
    const d = this.detail();
    return d ? this.shop.serviceOrders().find((o) => o.id === d.id) ?? null : null;
  });

  readonly columns = computed<DataColumn<ServiceOrder>[]>(() => [
    { key: 'code', header: this.tr('orders.columns.code'), cell: this.codeCell() },
    { key: 'clientId', header: this.tr('orders.columns.client'), cell: this.clientCell() },
    { key: 'mechanicId', header: this.tr('orders.columns.mechanic'), cell: this.mechanicCell() },
    { key: 'status', header: this.tr('orders.columns.status'), cell: this.statusCell() },
    { key: 'dueAt', header: this.tr('orders.columns.due'), cell: this.dueCell() },
    { key: 'total', header: this.tr('orders.columns.total'), align: 'right', cell: this.totalCell() },
    { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell() },
  ]);

  mechanicValue() {
    const id = this.shop.orderFilters().mechanicId;
    return id == null ? '' : String(id);
  }
  daysValue() {
    return String(this.shop.orderFilters().days);
  }

  constructor() {
    usePageTitle('orders.title');
  }

  openNew() {
    this.editing.set(null);
    this.modalOpen.set(true);
  }
  openEdit(o: ServiceOrder) {
    this.editing.set(o);
    this.detail.set(null);
    this.modalOpen.set(true);
  }

  vehicle(id: number) {
    return vehicleById(this.shop.vehicles(), id);
  }
  clientName(id: number) {
    return clientById(this.shop.clients(), id)?.name ?? '—';
  }
  mechanicName(id: number) {
    return mechanicById(this.shop.mechanics(), id)?.name ?? '—';
  }
  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  fd(v: string) {
    return formatDate(v, this.transloco.getActiveLang());
  }
  tr(key: string) {
    return this.transloco.translate(key);
  }
}
