import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-about',
  imports: [Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="nosotros" class="bg-storm py-20 text-ink sm:py-28">
      <div class="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div appReveal class="grid aspect-[2/1] grid-cols-3 grid-rows-2 gap-2 sm:gap-3">
          <img
            src="images/brand/cerlin-negra.webp"
            alt="Gorra negra con el logo de CerlinUrban bordado en blanco"
            width="1200"
            height="900"
            loading="lazy"
            class="col-span-2 row-span-2 size-full rounded-xl object-cover"
          />
          <img
            src="images/brand/cerlin-blanca.webp"
            alt="Gorra blanca con el logo de CerlinUrban bordado en negro"
            width="1200"
            height="900"
            loading="lazy"
            class="size-full rounded-xl object-cover"
          />
          <img
            src="images/brand/cerlin-cafe-verde.webp"
            alt="Gorra café con visera verde y el logo de CerlinUrban bordado en verde"
            width="1200"
            height="960"
            loading="lazy"
            class="size-full rounded-xl object-cover"
          />
        </div>

        <div appReveal="120">
          <p class="mb-4 text-sm font-bold tracking-[0.3em] text-ink uppercase">
            Sobre nosotros
          </p>
          <h2 class="font-display text-5xl leading-[1] uppercase sm:text-6xl">
            Más que una gorra, una forma de expresarte
          </h2>
          <p class="mt-6 max-w-lg text-lg text-ink/85">
            CerlinUrban es una marca de gorras enfocada en el estilo, la personalidad y la
            autenticidad. Cada diseño está pensado para que lo lleves a tu manera.
          </p>
          <ul class="mt-8 divide-y divide-ink/30 border-y border-ink/30">
            @for (v of values; track v.title) {
              <li class="flex items-baseline gap-4 py-4">
                <span class="w-32 shrink-0 font-display text-2xl tracking-wide uppercase">{{
                  v.title
                }}</span>
                <span class="text-ink/85">{{ v.text }}</span>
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
