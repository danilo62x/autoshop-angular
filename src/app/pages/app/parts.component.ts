import { ChangeDetectionStrategy, Component, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { filterParts, suppliers } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import type { Part } from '../../data/types';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { FilterBarComponent } from '../../components/ui/filter-bar.component';
import { FilterSelectComponent } from '../../components/ui/filter-select.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { StockBadgeComponent } from '../../components/as/stock-badge.component';
import { PartModalComponent } from '../../components/as/part-modal.component';

@Component({
  selector: 'app-parts-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    FilterBarComponent,
    FilterSelectComponent,
    EmptyStateComponent,
    ModalComponent,
    IconComponent,
    StockBadgeComponent,
    PartModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('parts.title')" [subtitle]="t('parts.subtitle')" [hasAction]="true">
        <button
          type="button"
          (click)="openNew()"
          class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="plus" [size]="18" /> {{ t('parts.new') }}
        </button>
      </app-page-header>

      <app-filter-bar [search]="query()" (searchChange)="query.set($event)" [searchPlaceholder]="t('parts.searchPlaceholder')">
        <app-filter-select [value]="supplier()" (valueChange)="supplier.set($event)" [label]="t('parts.supplier')">
          <option value="">{{ t('common.all') }}</option>
          @for (s of supplierList(); track s) {
            <option [value]="s">{{ s }}</option>
          }
        </app-filter-select>
        <label class="flex cursor-pointer items-center gap-2 text-sm text-body">
          <input type="checkbox" [ngModel]="lowOnly()" (ngModelChange)="lowOnly.set($event)" class="h-4 w-4 rounded border-themed accent-brand-500" />
          {{ t('parts.lowStockOnly') }}
        </label>
      </app-filter-bar>

      @if (filtered().length > 0) {
        <app-data-table [columns]="columns()" [data]="filtered()" [pageSize]="10" [searchable]="false" />
      } @else {
        <div class="surface-card rounded-xl border">
          <app-empty-state icon="box" [title]="t('parts.empty')" />
        </div>
      }

      <app-part-modal [open]="modalOpen()" [part]="editing()" (closeModal)="modalOpen.set(false)" />

      <app-modal
        [open]="adjusting() !== null"
        [title]="t('parts.adjustStock')"
        [subtitle]="adjusting()?.name"
        size="sm"
        [hasFooter]="true"
        (closed)="adjusting.set(null)"
      >
        <p class="mb-3 text-sm text-muted">{{ t('parts.adjustHint') }}</p>
        <input
          type="number"
          [ngModel]="adjustValue()"
          (ngModelChange)="adjustValue.set($event)"
          placeholder="0"
          class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        />
        <div modalFooter>
          <button type="button" (click)="adjusting.set(null)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('common.cancel') }}
          </button>
          <button type="button" (click)="confirmAdjust()" class="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('common.confirm') }}
          </button>
        </div>
      </app-modal>
    </div>

    <ng-template #nameCell let-p>
      <div>
        <p class="font-medium text-heading">{{ p.name }}</p>
        <p class="text-xs text-muted">{{ p.code }} · {{ p.supplier }}</p>
      </div>
    </ng-template>
    <ng-template #priceCell let-p><span class="font-medium text-heading">{{ fc(p.price) }}</span></ng-template>
    <ng-template #costCell let-p><span class="text-muted">{{ fc(p.cost) }}</span></ng-template>
    <ng-template #stockCell let-p><app-stock-badge [part]="p" /></ng-template>
    <ng-template #actionsCell let-p>
      <div class="flex items-center justify-end gap-1">
        <button type="button" (click)="openAdjust(p)" class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600" [title]="tr('parts.adjustStock')">
          <app-icon name="box" [size]="15" />
        </button>
        <button type="button" (click)="openEdit(p)" class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600" [title]="tr('common.edit')">
          <app-icon name="edit" [size]="15" />
        </button>
      </div>
    </ng-template>
  `,
})
export class PartsPageComponent {
  shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly nameCell = viewChild.required<TemplateRef<{ $implicit: Part }>>('nameCell');
  readonly priceCell = viewChild.required<TemplateRef<{ $implicit: Part }>>('priceCell');
  readonly costCell = viewChild.required<TemplateRef<{ $implicit: Part }>>('costCell');
  readonly stockCell = viewChild.required<TemplateRef<{ $implicit: Part }>>('stockCell');
  readonly actionsCell = viewChild.required<TemplateRef<{ $implicit: Part }>>('actionsCell');

  readonly query = signal('');
  readonly supplier = signal('');
  readonly lowOnly = signal(false);
  readonly editing = signal<Part | null>(null);
  readonly modalOpen = signal(false);
  readonly adjusting = signal<Part | null>(null);
  readonly adjustValue = signal('');

  readonly supplierList = computed(() => suppliers(this.shop.parts()));
  readonly filtered = computed(() =>
    filterParts(this.shop.parts(), { query: this.query(), supplier: this.supplier() || undefined, lowStockOnly: this.lowOnly() })
  );

  readonly columns = computed<DataColumn<Part>[]>(() => [
    { key: 'name', header: this.tr('parts.columns.name'), cell: this.nameCell() },
    { key: 'price', header: this.tr('parts.columns.price'), align: 'right', cell: this.priceCell() },
    { key: 'cost', header: this.tr('parts.columns.cost'), align: 'right', cell: this.costCell() },
    { key: 'stock', header: this.tr('parts.columns.stock'), accessor: (r) => r.stock, cell: this.stockCell() },
    { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell() },
  ]);

  constructor() {
    usePageTitle('parts.title');
  }

  openNew() {
    this.editing.set(null);
    this.modalOpen.set(true);
  }
  openEdit(p: Part) {
    this.editing.set(p);
    this.modalOpen.set(true);
  }
  openAdjust(p: Part) {
    this.adjusting.set(p);
    this.adjustValue.set('');
  }

  confirmAdjust() {
    const p = this.adjusting();
    if (!p) return;
    this.shop.adjustStock(p.id, Math.round(Number(this.adjustValue()) || 0));
    this.ui.notifySuccess(this.transloco.translate('parts.stockAdjusted'));
    this.adjusting.set(null);
    this.adjustValue.set('');
  }

  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  tr(key: string) {
    return this.transloco.translate(key);
  }
}
