import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CapIllustration } from '../../shared/components/cap-illustration/cap-illustration';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-about',
  imports: [CapIllustration, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="nosotros" class="bg-bone py-20 text-ink sm:py-28">
      <div class="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div appReveal class="grid grid-cols-6 grid-rows-2 gap-3" aria-hidden="true">
          <div class="col-span-4 row-span-2 flex items-center bg-ink p-4">
            <app-cap-illustration class="w-full" body="#ff4d1f" brim="#0c0c0d" accent="#f1ede4" />
          </div>
          <div class="col-span-2 flex items-center bg-signal p-2">
            <app-cap-illustration
              class="w-full"
              body="#0c0c0d"
              brim="#1b1b1e"
              accent="#ff4d1f"
              [flat]="true"
            />
          </div>
          <div class="col-span-2 flex items-center bg-white p-2">
            <app-cap-illustration class="w-full" body="#1f3556" brim="#16253d" accent="#f1ede4" />
          </div>
        </div>

        <div appReveal="120">
          <p class="mb-4 text-sm font-bold tracking-[0.3em] text-[#c63a12] uppercase">
            Sobre nosotros
          </p>
          <h2 class="font-display text-5xl leading-[1] uppercase sm:text-6xl">
            Más que una gorra, una forma de expresarte
          </h2>
          <p class="mt-6 max-w-lg text-lg text-ink/75">
            CerlinUrban es una marca de gorras enfocada en el estilo, la personalidad y la
            autenticidad. Cada diseño está pensado para que lo lleves a tu manera.
          </p>
          <ul class="mt-8 divide-y divide-ink/15 border-y border-ink/15">
            @for (v of values; track v.title) {
              <li class="flex items-baseline gap-4 py-4">
                <span class="w-32 shrink-0 font-display text-2xl tracking-wide uppercase">{{
                  v.title
                }}</span>
                <span class="text-ink/70">{{ v.text }}</span>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
})
export class About {
  protected readonly values = [
    { title: 'Estilo', text: 'Diseños que se notan sin esforzarse.' },
    { title: 'Personalidad', text: 'Cada gorra cuenta algo de quien la lleva.' },
    { title: 'Autenticidad', text: 'Ser tú, sin copiar a nadie.' },
  ];
}
