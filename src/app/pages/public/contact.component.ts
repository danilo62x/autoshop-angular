import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { UiService } from '../../core/services/ui.service';
import { usePageTitle } from '../../core/page-title';
import { IconComponent } from '../../components/ui/icon-base.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';

const INFO = [
  { icon: 'map-pin', key: 'address' },
  { icon: 'phone', key: 'phone' },
  { icon: 'mail', key: 'email' },
  { icon: 'clock', key: 'hours' },
];

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, IconComponent, FormFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="text-center">
        <h1 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('contact.title') }}</h1>
        <p class="mt-2 text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="mt-10 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div class="space-y-6">
          <div class="surface-card rounded-2xl border p-6">
            <h2 class="text-lg font-semibold text-heading">{{ t('contact.infoTitle') }}</h2>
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
            <img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&h=400&fit=crop&q=70&auto=format" alt="" class="h-56 w-full object-cover" />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-6">
          <h2 class="text-lg font-semibold text-heading">{{ t('contact.formTitle') }}</h2>
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mt-5 space-y-4">
            <app-form-field [control]="ctrl('name')" name="name" [label]="t('contact.name')" placeholder="João Silva" [errorText]="t('contact.errors.name')" />
            <app-form-field [control]="ctrl('email')" name="email" type="email" [label]="t('contact.email')" placeholder="joao@email.com" [errorText]="t('contact.errors.email')" />
            <app-form-field [control]="ctrl('message')" name="message" control-type="textarea" [rows]="5" [label]="t('contact.message')" [errorText]="t('contact.errors.message')" />
            <button type="submit" class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
              <app-icon name="mail" [size]="16" /> {{ t('contact.send') }}
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  readonly info = INFO;

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    message: ['', Validators.required],
  });

  constructor() {
    usePageTitle('contact.title');
  }

  ctrl(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ui.notifySuccess(this.transloco.translate('contact.success'));
    this.form.reset({ name: '', email: '', message: '' });
  }
}
