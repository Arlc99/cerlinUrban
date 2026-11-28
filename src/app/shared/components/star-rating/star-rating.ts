import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideStar } from '@lucide/angular';

/** Estrellas de calificación. Solo lectura, o interactivas con `interactive`. */
@Component({
  selector: 'app-star-rating',
  imports: [LucideStar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (interactive()) {
      <div class="inline-flex gap-1" role="radiogroup" aria-label="Calificación">
        @for (n of stars; track n) {
          <button
            type="button"
            role="radio"
            [attr.aria-checked]="value() === n"
            [attr.aria-label]="n + (n === 1 ? ' estrella' : ' estrellas')"
            class="rounded p-0.5 transition-all duration-300 ease-in-out hover:scale-125 active:scale-90"
            (click)="changed.emit(n)"
          >
            <svg lucideStar [class]="starClass(n)" aria-hidden="true"></svg>
          </button>
        }
      </div>
    } @else {
      <span class="inline-flex gap-0.5" role="img" [attr.aria-label]="'Calificación ' + value().toFixed(1) + ' de 5'">
        @for (n of stars; track n) {
          <svg lucideStar [class]="starClass(n)" aria-hidden="true"></svg>
        }
      </span>
    }
  `,
})
export class StarRating {
  readonly value = input(0);
  readonly interactive = input(false);
  readonly size = input('size-4');
  readonly changed = output<number>();

  protected readonly stars = [1, 2, 3, 4, 5];

  protected starClass(n: number): string {
    const on = Math.round(this.value()) >= n;
    return `${this.size()} ${on ? 'fill-signal text-signal' : 'text-white/40'}`;
  }
}
