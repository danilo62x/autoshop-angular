import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../core/services/auth.service';
import { ShopService } from '../../core/services/shop.service';
import { UiService } from '../../core/services/ui.service';
import { usePageTitle } from '../../core/page-title';
import { formatCurrency } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent, TabItem } from '../../components/ui/tabs.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { IconComponent } from '../../components/ui/icon-base.component';

type NotifKey = 'orderReady' | 'lowStock' | 'newAppointment' | 'marketing';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, PageHeaderComponent, TabsComponent, SwitchToggleComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" />
      <div class="surface-card rounded-2xl border p-5 sm:p-6">
        <app-tabs [tabs]="tabItems(t)" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <div class="max-w-xl space-y-4">
                <label class="space-y-1.5">
                  <span class="block text-sm font-medium text-heading">{{ t('settings.name') }}</span>
                  <input [class]="ctrl" [ngModel]="name()" (ngModelChange)="name.set($event)" />
                </label>
                <label class="space-y-1.5">
                  <span class="block text-sm font-medium text-heading">{{ t('settings.email') }}</span>
                  <input [class]="ctrl" [ngModel]="auth.user()?.email ?? ''" disabled />
                </label>
                <label class="space-y-1.5">
                  <span class="block text-sm font-medium text-heading">{{ t('settings.phone') }}</span>
                  <input [class]="ctrl" [ngModel]="phone()" (ngModelChange)="phone.set($event)" />
                </label>
                <button type="button" (click)="saveProfile()" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
            @case (1) {
              <div class="max-w-xl space-y-4">
                <label class="space-y-1.5">
                  <span class="block text-sm font-medium text-heading">{{ t('settings.shopName') }}</span>
                  <input [class]="ctrl" [ngModel]="shopName()" (ngModelChange)="shopName.set($event)" />
                </label>
                <div class="grid gap-4 sm:grid-cols-2">
                  <label class="space-y-1.5">
                    <span class="block text-sm font-medium text-heading">{{ t('settings.shopPhone') }}</span>
                    <input [class]="ctrl" [ngModel]="shopPhone()" (ngModelChange)="shopPhone.set($event)" />
                  </label>
                  <label class="space-y-1.5">
                    <span class="block text-sm font-medium text-heading">{{ t('settings.shopCnpj') }}</span>
                    <input [class]="ctrl" [ngModel]="shopCnpj()" (ngModelChange)="shopCnpj.set($event)" />
                  </label>
                </div>
                <label class="space-y-1.5">
                  <span class="block text-sm font-medium text-heading">{{ t('settings.shopAddress') }}</span>
                  <input [class]="ctrl" [ngModel]="shopAddress()" (ngModelChange)="shopAddress.set($event)" />
                </label>
                <button type="button" (click)="notify()" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
            @case (2) {
              <div class="space-y-3">
                <p class="text-sm text-muted">{{ t('settings.servicesHint') }}</p>
                <ul class="divide-y divide-themed rounded-xl border border-themed">
                  @for (s of shop.services(); track s.id) {
                    <li class="flex items-center justify-between gap-3 px-4 py-3">
                      <div class="flex items-center gap-3">
                        <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                          <app-icon name="wrench" [size]="16" />
                        </span>
                        <div>
                          <p class="text-sm font-medium text-heading">{{ s.name }}</p>
                          <p class="text-xs text-muted">{{ s.estimatedTime }} {{ t('common.minutes') }}</p>
                        </div>
                      </div>
                      <span class="text-sm font-semibold text-heading">{{ fc(s.price) }}</span>
                    </li>
                  }
                </ul>
              </div>
            }
            @case (3) {
              <div class="max-w-xl space-y-1">
                @for (key of notifKeys; track key) {
                  <div class="flex items-center justify-between border-b border-themed py-4 last:border-0">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ t('settings.notif.' + key) }}</p>
                      <p class="text-xs text-muted">{{ t('settings.notif.' + key + 'Desc') }}</p>
                    </div>
                    <app-switch-toggle [checked]="notifs()[key]" (changed)="toggleNotif(key, $event)" />
                  </div>
                }
              </div>
            }
          }
        </app-tabs>
      </div>
    </div>
  `,
})
export class SettingsPageComponent {
  auth = inject(AuthService);
  shop = inject(ShopService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly ctrl = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring';
  readonly notifKeys: NotifKey[] = ['orderReady', 'lowStock', 'newAppointment', 'marketing'];

  readonly tab = signal(0);
  readonly name = signal(this.auth.user()?.name ?? '');
  readonly phone = signal(this.auth.user()?.phone ?? '');
  readonly shopName = signal(this.auth.user()?.shop ?? '');
  readonly shopPhone = signal('+55 11 4002-8922');
  readonly shopCnpj = signal('12.345.678/0001-90');
  readonly shopAddress = signal(this.transloco.translate('contact.addressValue'));
  readonly notifs = signal<Record<NotifKey, boolean>>({ orderReady: true, lowStock: true, newAppointment: true, marketing: false });

  constructor() {
    usePageTitle('settings.title');
  }

  tabItems(t: (key: string) => string): TabItem[] {
    return [
      { label: t('settings.tabs.profile'), icon: 'user' },
      { label: t('settings.tabs.shop'), icon: 'building' },
      { label: t('settings.tabs.services'), icon: 'wrench' },
      { label: t('settings.tabs.notifications'), icon: 'bell' },
    ];
  }

  saveProfile() {
    this.auth.updateProfile({ name: this.name(), phone: this.phone(), shop: this.shopName() });
    this.notify();
  }

  toggleNotif(key: NotifKey, val: boolean) {
    this.notifs.update((n) => ({ ...n, [key]: val }));
    this.notify();
  }

  notify() {
    this.ui.notifySuccess(this.transloco.translate('settings.saved'));
  }

  fc(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
}
