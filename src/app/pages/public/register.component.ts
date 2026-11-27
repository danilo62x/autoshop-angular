import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { usePageTitle } from '../../core/page-title';
import { IconComponent } from '../../components/ui/icon-base.component';
import { AuthShellComponent } from '../../components/layout/auth-shell.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [FormsModule, RouterLink, TranslocoModule, IconComponent, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell
      *transloco="let t"
      [title]="t('auth.registerTitle')"
      [subtitle]="t('auth.registerSubtitle')"
      [hasFooter]="true"
    >
      <form (ngSubmit)="handleSubmit()" class="space-y-5">
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('auth.name') }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="user" [size]="18" /></span>
            <input type="text" required [ngModel]="name()" (ngModelChange)="name.set($event)" name="name" [placeholder]="t('auth.namePlaceholder')" [class]="inputCls" />
          </div>
        </div>
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('auth.email') }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="mail" [size]="18" /></span>
            <input type="email" required [ngModel]="email()" (ngModelChange)="email.set($event)" name="email" placeholder="seu@email.com" [class]="inputCls" />
          </div>
        </div>
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('auth.password') }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="lock" [size]="18" /></span>
            <input type="password" required [ngModel]="password()" (ngModelChange)="password.set($event)" name="password" placeholder="••••••••" [class]="inputCls" />
          </div>
        </div>
        <button
          type="submit"
          [disabled]="loading()"
          class="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring disabled:opacity-60"
        >
          {{ loading() ? t('auth.loggingIn') : t('auth.registerCta') }}
        </button>
      </form>

      <ng-container authFooter>
        {{ t('auth.hasAccount') }}
        <a routerLink="/login" class="font-medium text-brand-500 hover:text-brand-600">{{ t('auth.loginCta') }}</a>
      </ng-container>
    </app-auth-shell>
  `,
})
export class RegisterPageComponent {
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private router = inject(Router);

  readonly inputCls =
    'h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900';

  readonly name = signal('');
  readonly email = signal('');
  readonly password = signal('');
  readonly loading = signal(false);

  constructor() {
    usePageTitle('auth.registerTitle');
  }

  async handleSubmit() {
    this.loading.set(true);
    const ok = await this.auth.register(this.name(), this.email(), this.password());
    this.loading.set(false);
    if (ok) {
      this.ui.notifySuccess(this.transloco.translate('auth.registerSuccess'));
      this.router.navigate(['/app']);
    }
  }
}
