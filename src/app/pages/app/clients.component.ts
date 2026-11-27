import { ChangeDetectionStrategy, Component, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { ordersForClient, vehiclesForClient } from '../../data/query';
import { formatCurrency, formatDate } from '../../lib/format';
import type { Client } from '../../data/types';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { DrawerComponent } from '../../components/ui/drawer.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { PlateBadgeComponent } from '../../components/as/plate-badge.component';
import { StatusPillComponent } from '../../components/as/status-pill.component';

@Component({
  selector: 'app-clients-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    DrawerComponent,
    AvatarComponent,
    IconComponent,
    PlateBadgeComponent,
    StatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('clients.title')" [subtitle]="t('clients.subtitle')" />

      <app-data-table [columns]="columns()" [data]="shop.clients()" [pageSize]="10" />

      <app-drawer
        [open]="selected() !== null"
        [title]="selected()?.name"
        [subtitle]="selected()?.city"
        width="max-w-lg"
        (closed)="selected.set(null)"
      >
        @if (selected(); as c) {
          <div class="space-y-6">
            <div class="flex items-center gap-4">
              <app-avatar [name]="c.name" size="xl" />
              <div class="space-y-1 text-sm">
                <p class="flex items-center gap-2 text-body"><app-icon name="mail" [size]="14" /> {{ c.email }}</p>
                <p class="flex items-center gap-2 text-body"><app-icon name="phone" [size]="14" /> {{ c.phone }}</p>
                <p class="text-xs text-muted">{{ t('clients.since', { date: fd(c.since) }) }}</p>
              </div>
            </div>

            <div>
              <p class="mb-3 text-sm font-semibold text-heading">{{ t('clients.vehicles') }}</p>
              <div class="space-y-2">
                @for (v of clientVehicles(); track v.id) {
                  <div class="flex items-center justify-between rounded-xl border border-themed p-3">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ v.brand }} {{ v.model }}</p>
                      <p class="text-xs text-muted">{{ v.year }} · {{ v.color }}</p>
                    </div>
                    <app-plate-badge [plate]="v.plate" size="sm" />
                  </div>
                }
              </div>
            </div>

            <div>
              <p class="mb-3 text-sm font-semibold text-heading">{{ t('clients.orders') }}</p>
              @if (clientOrders().length === 0) {
                <p class="py-4 text-center text-sm text-muted">{{ t('clients.noOrders') }}</p>
              } @else {
                <ul class="space-y-2">
                  @for (o of clientOrders(); track o.id) {
                    <li class="flex items-center justify-between rounded-xl border border-themed p-3">
                      <div>
                        <p class="text-sm font-medium text-heading">{{ o.code }}</p>
                        <p class="text-xs text-muted">{{ fd(o.createdAt) }}</p>
                      </div>
                      <div class="flex items-center gap-3">
                        <span class="text-sm font-semibold text-heading">{{ fc(o.total) }}</span>
                        <app-status-pill [status]="o.status" />
                      </div>
                    </li>
                  }
                </ul>
              }
            </div>
          </div>
        }
      </app-drawer>
    </div>

    <ng-template #nameCell let-c>
      <div class="flex items-center gap-3">
        <app-avatar [name]="c.name" size="sm" />
        <div>
          <p class="font-medium text-heading">{{ c.name }}</p>
          <p class="text-xs text-muted">{{ c.city }}</p>
        </div>
      </div>
    </ng-template>
    <ng-template #contactCell let-c>
      <div class="text-sm">
        <p class="text-body">{{ c.phone }}</p>
        <p class="text-xs text-muted">{{ c.email }}</p>
      </div>
    </ng-template>
    <ng-template #vehiclesCell let-c><span class="text-muted">{{ vehicleCount(c.id) }}</span></ng-template>
    <ng-template #actionsCell let-c>
      <div class="flex justify-end">
        <button type="button" (click)="selected.set(c)" class="flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-muted transition hover:text-brand-600">
          <app-icon name="eye" [size]="14" /> {{ tr('clients.viewProfile') }}
        </button>
      </div>
    </ng-template>
  `,
})
export class ClientsPageComponent {
  shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  readonly nameCell = viewChild.required<TemplateRef<{ $implicit: Client }>>('nameCell');
  readonly contactCell = viewChild.required<TemplateRef<{ $implicit: Client }>>('contactCell');
  readonly vehiclesCell = viewChild.required<TemplateRef<{ $implicit: Client }>>('vehiclesCell');
  readonly actionsCell = viewChild.required<TemplateRef<{ $implicit: Client }>>('actionsCell');

  readonly selected = signal<Client | null>(null);

  readonly clientVehicles = computed(() => {
    const c = this.selected();
    return c ? vehiclesForClient(this.shop.vehicles(), c.id) : [];
  });
  readonly clientOrders = computed(() => {
    const c = this.selected();
    return c ? ordersForClient(this.shop.serviceOrders(), c.id) : [];
  });

  readonly columns = computed<DataColumn<Client>[]>(() => [
    { key: 'name', header: this.tr('clients.columns.name'), cell: this.nameCell() },
    { key: 'phone', header: this.tr('clients.columns.contact'), cell: this.contactCell() },
    { key: 'vehicles', header: this.tr('clients.columns.vehicles'), accessor: (r) => vehiclesForClient(this.shop.vehicles(), r.id).length, cell: this.vehiclesCell() },
    { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell() },
  ]);

  constructor() {
    usePageTitle('clients.title');
  }

  vehicleCount(id: number) {
    return vehiclesForClient(this.shop.vehicles(), id).length;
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
