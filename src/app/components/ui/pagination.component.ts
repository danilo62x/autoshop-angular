import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { IconComponent } from './icon-base.component';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (totalPages > 1) {
      <nav class="flex items-center justify-center gap-2" aria-label="Pagination">
        <button
          type="button"
          (click)="emit(page - 1)"
          [disabled]="page <= 1"
          class="flex h-10 min-w-10 items-center justify-center rounded-lg border border-themed px-3 text-sm font-medium transition disabled:opacity-40 text-muted hover:text-heading"
          aria-label="Previous"
        >
          <app-icon name="chevron-left" [size]="16" />
        </button>
        @for (p of pages; track $index) {
          @if (p === '...') {
            <span class="px-1 text-muted">…</span>
          } @else {
            <button
              type="button"
              (click)="emit($any(p))"
              [class]="
                'flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition ' +
                (p === page ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:text-heading')
              "
            >
              {{ p }}
            </button>
          }
        }
        <button
          type="button"
          (click)="emit(page + 1)"
          [disabled]="page >= totalPages"
          class="flex h-10 min-w-10 items-center justify-center rounded-lg border border-themed px-3 text-sm font-medium transition disabled:opacity-40 text-muted hover:text-heading"
          aria-label="Next"
        >
          <app-icon name="chevron-right" [size]="16" />
        </button>
      </nav>
    }
  `,
})
export class PaginationComponent {
  @Input({ required: true })
  set page(v: number) {
    this._page = v;
    this.build();
  }
  get page(): number {
    return this._page;
  }
  private _page = 1;

  @Input({ required: true })
  set totalPages(v: number) {
    this._totalPages = v;
    this.build();
  }
  get totalPages(): number {
    return this._totalPages;
  }
  private _totalPages = 1;

  @Output() pageChange = new EventEmitter<number>();

  protected pages: (number | '...')[] = [];

  private build() {
    const out: (number | '...')[] = [];
    for (let i = 1; i <= this._totalPages; i++) {
      if (i === 1 || i === this._totalPages || (i >= this._page - 1 && i <= this._page + 1)) {
        out.push(i);
      } else if (out[out.length - 1] !== '...') {
        out.push('...');
      }
    }
    this.pages = out;
  }

  emit(p: number) {
    if (p >= 1 && p <= this._totalPages) this.pageChange.emit(p);
  }
}
