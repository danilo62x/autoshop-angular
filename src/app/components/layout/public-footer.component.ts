import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-public-footer',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-themed surface-card" *transloco="let t">
      <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div class="grid gap-8 lg:grid-cols-4">
          <div class="max-w-sm">
            <a routerLink="/" class="flex items-center gap-2.5">
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <app-icon name="wrench" [size]="18" />
              </span>
              <span class="text-lg font-bold text-heading">{{ t('brand') }}</span>
            </a>
            <p class="mt-4 text-sm text-muted">{{ t('footer.tagline') }}</p>
            <div class="mt-5 space-y-2 text-sm text-muted">
              <p class="flex items-center gap-2">
                <app-icon name="map-pin" [size]="15" /> {{ t('contact.addressValue') }}
              </p>
              <p class="flex items-center gap-2">
                <app-icon name="clock" [size]="15" /> {{ t('contact.hoursValue') }}
              </p>
            </div>
          </div>
          <div>
            <h4 class="text-sm font-semibold text-heading">{{ t('footer.explore') }}</h4>
            <ul class="mt-3 space-y-2 text-sm">
              <li><a routerLink="/servicos" class="text-muted transition hover:text-brand-600">{{ t('nav.services') }}</a></li>
              <li><a routerLink="/agendar" class="text-muted transition hover:text-brand-600">{{ t('nav.book') }}</a></li>
              <li><a routerLink="/sobre" class="text-muted transition hover:text-brand-600">{{ t('nav.about') }}</a></li>
            </ul>
          </div>
          <div>
            <h4 class="text-sm font-semibold text-heading">{{ t('footer.company') }}</h4>
            <ul class="mt-3 space-y-2 text-sm">
              <li><a routerLink="/sobre" class="text-muted transition hover:text-brand-600">{{ t('nav.about') }}</a></li>
              <li><a routerLink="/contato" class="text-muted transition hover:text-brand-600">{{ t('nav.contact') }}</a></li>
              <li><a routerLink="/login" class="text-muted transition hover:text-brand-600">{{ t('nav.login') }}</a></li>
            </ul>
          </div>
          <div>
            <h4 class="text-sm font-semibold text-heading">{{ t('footer.legal') }}</h4>
            <ul class="mt-3 space-y-2 text-sm">
              <li><a href="#" class="text-muted transition hover:text-brand-600">{{ t('footer.privacy') }}</a></li>
              <li><a href="#" class="text-muted transition hover:text-brand-600">{{ t('footer.terms') }}</a></li>
            </ul>
          </div>
        </div>
        <div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p class="text-xs text-muted">© {{ year }} {{ t('brand') }}. {{ t('footer.rights') }}</p>
          <div class="flex items-center gap-3">
            @for (icon of socials; track icon) {
              <a [href]="'#'" [attr.aria-label]="icon" class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500">
                <app-icon [name]="icon" [size]="16" />
              </a>
            }
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class PublicFooterComponent {
  year = new Date().getFullYear();
  socials = ['github', 'slack', 'globe'];
}
