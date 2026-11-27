import { ChangeDetectionStrategy, Component, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { clientById, vehicleHistory } from '../../data/query';
import { formatCurrency, formatDate, formatNumber } from '../../lib/format';
import type { Vehicle } from '../../data/types';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { DrawerComponent } from '../../components/ui/drawer.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { PlateBadgeComponent } from '../../components/as/plate-badge.component';
import { StatusPillComponent } from '../../components/as/status-pill.component';

@Component({
  selector: 'app-vehicles-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    DrawerComponent,
    EmptyStateComponent,
    IconComponent,
    PlateBadgeComponent,
    StatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('vehicles.title')" [subtitle]="t('vehicles.subtitle')" />

      <app-data-table [columns]="columns()" [data]="shop.vehicles()" [pageSize]="10" />

      <app-drawer
        [open]="selected() !== null"
        [title]="selected() ? selected()!.brand + ' ' + selected()!.model : ''"
        [subtitle]="selected() ? selected()!.year + ' · ' + selected()!.color : ''"
        width="max-w-lg"
        (closed)="selected.set(null)"
      >
        @if (selected(); as v) {
          <div class="space-y-6">
            <div class="flex items-center justify-between">
              <app-plate-badge [plate]="v.plate" />
              <span class="flex items-center gap-1.5 text-sm text-muted">
                <app-icon name="gauge" [size]="16" /> {{ fn(v.km) }} km
              </span>
            </div>

            @if (selectedClient(); as c) {
              <div class="rounded-xl border border-themed p-4">
                <p class="text-xs text-muted">{{ t('vehicles.columns.owner') }}</p>
                <p class="mt-0.5 font-semibold text-heading">{{ c.name }}</p>
                <p class="text-sm text-muted">{{ c.phone }} · {{ c.email }}</p>
              </div>
            }

            <div>
              <p class="mb-3 text-sm font-semibold text-heading">{{ t('vehicles.serviceHistory') }}</p>
              @if (history().length === 0) {
                <app-empty-state icon="clipboard-list" [title]="t('vehicles.noHistory')" />
              } @else {
                <ul class="space-y-3">
                  @for (o of history(); track o.id) {
                    <li class="rounded-xl border border-themed p-3">
                      <div class="flex items-center justify-between">
                        <span class="text-sm font-medium text-heading">{{ o.code }}</span>
                        <app-status-pill [status]="o.status" />
                      </div>
                      <p class="mt-1 text-xs text-muted">{{ fd(o.createdAt) }} · {{ fn(o.km) }} km</p>
                      <ul class="mt-2 space-y-0.5 text-xs text-muted">
                        @for (it of o.items; track it.id) {
                          <li>· {{ it.qty }}× {{ it.name }}</li>
                        }
                      </ul>
                      <p class="mt-2 text-right text-sm font-semibold text-brand-600 dark:text-brand-400">{{ fc(o.total) }}</p>
                    </li>
                  }
                </ul>
              }
            </div>
          </div>
        }
      </app-drawer>
    </div>

    <ng-template #vehicleCell let-v>
      <div class="flex items-center gap-3">
        <app-plate-badge [plate]="v.plate" size="sm" />
        <div>
          <p class="font-medium text-heading">{{ v.brand }} {{ v.model }}</p>
          <p class="text-xs text-muted">{{ v.year }} · {{ v.color }}</p>
        </div>
      </div>
    </ng-template>
    <ng-template #ownerCell let-v><span class="text-body">{{ clientName(v.clientId) }}</span></ng-template>
    <ng-template #kmCell let-v><span class="text-muted">{{ fn(v.km) }} km</span></ng-template>
    <ng-template #actionsCell let-v>
      <div class="flex justify-end">
        <button type="button" (click)="selected.set(v)" class="flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-muted transition hover:text-brand-600">
          <app-icon name="clipboard-list" [size]="14" /> {{ tr('vehicles.history') }}
        </button>
      </div>
    </ng-template>
  `,
})
export class VehiclesPageComponent {
  shop = inject(ShopService);
  private transloco = inject(TranslocoService);

  readonly vehicleCell = viewChild.required<TemplateRef<{ $implicit: Vehicle }>>('vehicleCell');
  readonly ownerCell = viewChild.required<TemplateRef<{ $implicit: Vehicle }>>('ownerCell');
  readonly kmCell = viewChild.required<TemplateRef<{ $implicit: Vehicle }>>('kmCell');
  readonly actionsCell = viewChild.required<TemplateRef<{ $implicit: Vehicle }>>('actionsCell');

  readonly selected = signal<Vehicle | null>(null);

  readonly history = computed(() => {
    const v = this.selected();
    return v ? vehicleHistory(this.shop.serviceOrders(), v.id) : [];
  });
  selectedClient() {
    const v = this.selected();
    return v ? clientById(this.shop.clients(), v.clientId) : undefined;
  }

  readonly columns = computed<DataColumn<Vehicle>[]>(() => [
    { key: 'plate', header: this.tr('vehicles.columns.vehicle'), cell: this.vehicleCell() },
    { key: 'clientId', header: this.tr('vehicles.columns.owner'), cell: this.ownerCell() },
    { key: 'km', header: this.tr('vehicles.columns.km'), align: 'right', cell: this.kmCell() },
    { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell() },
  ]);

  constructor() {
    usePageTitle('vehicles.title');
  }

  clientName(id: number) {
    return clientById(this.shop.clients(), id)?.name ?? '—';
  }
  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  fd(v: string) {
    return formatDate(v, this.transloco.getActiveLang());
  }
  fn(v: number) {
    return formatNumber(v, this.transloco.getActiveLang());
  }
  tr(key: string) {
    return this.transloco.translate(key);
  }
}
