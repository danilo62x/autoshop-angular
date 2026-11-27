import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import type { Part } from '../../data/types';
import { ModalComponent } from '../ui/modal.component';
import { FormFieldComponent } from '../ui/form-field.component';

@Component({
  selector: 'app-part-modal',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, ModalComponent, FormFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      *transloco="let t"
      [open]="open"
      [title]="part ? t('parts.editTitle') : t('parts.newTitle')"
      size="lg"
      (closed)="closeModal.emit()"
    >
      <form [formGroup]="form" (ngSubmit)="handleSubmit()" class="space-y-4">
        <app-form-field [control]="ctrl('name')" name="name" [label]="t('parts.name')" [errorText]="t('common.required')" />
        <div class="grid gap-4 sm:grid-cols-2">
          <app-form-field [control]="ctrl('code')" name="code" [label]="t('parts.code')" [errorText]="t('common.required')" />
          <app-form-field [control]="ctrl('supplier')" name="supplier" [label]="t('parts.supplier')" [errorText]="t('common.required')" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <app-form-field [control]="ctrl('price')" name="price" type="number" [label]="t('parts.price')" />
          <app-form-field [control]="ctrl('cost')" name="cost" type="number" [label]="t('parts.cost')" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <app-form-field [control]="ctrl('stock')" name="stock" type="number" [label]="t('parts.stock')" />
          <app-form-field [control]="ctrl('minStock')" name="minStock" type="number" [label]="t('parts.minStock')" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" (click)="closeModal.emit()" class="rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('common.save') }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class PartModalComponent implements OnChanges {
  private shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  @Input() open = false;
  @Input() part: Part | null = null;
  @Output() closeModal = new EventEmitter<void>();

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    code: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    cost: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    minStock: [0, [Validators.required, Validators.min(0)]],
    supplier: ['', Validators.required],
  });

  ctrl(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }

  ngOnChanges(changes: SimpleChanges) {
    if ((changes['open'] || changes['part']) && this.open) {
      const p = this.part;
      this.form.reset(
        p
          ? { name: p.name, code: p.code, price: p.price, cost: p.cost, stock: p.stock, minStock: p.minStock, supplier: p.supplier }
          : { name: '', code: '', price: 0, cost: 0, stock: 0, minStock: 0, supplier: '' }
      );
    }
  }

  handleSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.value;
    const payload = {
      name: v.name,
      code: v.code,
      supplier: v.supplier,
      price: Number(v.price),
      cost: Number(v.cost),
      stock: Number(v.stock),
      minStock: Number(v.minStock),
    };
    if (this.part) this.shop.updatePart(this.part.id, payload);
    else this.shop.addPart(payload);
    this.ui.notifySuccess(this.transloco.translate('parts.saved'));
    this.closeModal.emit();
  }
}
