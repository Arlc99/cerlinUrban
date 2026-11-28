import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Banda con los colores del logo (blanco y negro) y texto en movimiento. */
@Component({
  selector: 'app-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-hidden bg-storm py-4 text-ink" role="presentation">
      <div class="marquee flex w-max" aria-hidden="true">
        @for (n of [0, 1]; track n) {
          <div class="flex shrink-0 items-center">
            @for (i of repeat; track i) {
              <span class="px-6 font-display text-3xl tracking-wider whitespace-nowrap uppercase sm:text-4xl">
                CerlinUrban
              </span>
              <span class="text-2xl">▲</span>
              <span class="px-6 font-display text-3xl tracking-wider whitespace-nowrap uppercase sm:text-4xl">
                Estilo urbano
              </span>
              <span class="text-2xl">▲</span>
              <a
                href="https://jualu.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                tabindex="-1"
                class="px-6 font-display text-3xl tracking-wider whitespace-nowrap uppercase underline-offset-4 transition-all duration-300 ease-in-out hover:text-signal hover:underline sm:text-4xl"
              >
                Crea tu marca empresarial · &#64;jualu
              </a>
              <span class="text-2xl">▲</span>
            }
          </div>
        }
      </div>
      <p class="sr-only">
        CerlinUrban, estilo urbano. Crea tu marca empresarial, descubre más en
        <a href="https://jualu.vercel.app/" target="_blank" rel="noopener noreferrer">&#64;jualu</a>
      </p>
    </div>
  `,
})
export class Banner {
  protected readonly repeat = [0, 1, 2];
}
