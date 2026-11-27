import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { BadgeComponent } from '../ui/badge.component';
import type { OrderStatus } from '../../data/types';

const COLOR: Record<OrderStatus, 'gray' | 'brand' | 'warning' | 'success'> = {
  orcamento: 'gray',
  aprovada: 'brand',
  execucao: 'brand',
  aguardando_peca: 'warning',
  pronta: 'success',
  entregue: 'success',
};

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge *transloco="let t" [color]="color()" [dot]="true">{{ t('orderStatuses.' + status) }}</app-badge>
  `,
})
export class StatusPillComponent {
  @Input({ required: true }) status!: OrderStatus;
  color() {
    return COLOR[this.status];
  }
}
