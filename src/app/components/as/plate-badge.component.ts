import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { formatPlate } from '../../lib/format';

/** A license-plate styled badge (Mercosul-ish blue strip + mono body). */
@Component({
  selector: 'app-plate-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="'inline-flex overflow-hidden rounded-md border border-gray-300 font-mono font-semibold tracking-wider dark:border-gray-600 ' + pad()">
      <span class="bg-brand-600 px-1.5 py-0.5 text-[9px] uppercase text-white">BR</span>
      <span class="bg-white px-2 py-0.5 text-gray-800 dark:bg-gray-100">{{ formatted() }}</span>
    </span>
  `,
})
export class PlateBadgeComponent {
  @Input({ required: true }) plate!: string;
  @Input() size: 'sm' | 'md' = 'md';

  pad() {
    return this.size === 'sm' ? 'text-xs' : 'text-sm';
  }
  formatted() {
    return formatPlate(this.plate);
  }
}
