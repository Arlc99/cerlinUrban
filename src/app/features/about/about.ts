import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideFingerprint, LucideShieldCheck, LucideSparkles } from '@lucide/angular';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-about',
  imports: [Reveal, LucideSparkles, LucideFingerprint, LucideShieldCheck],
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
          <ul class="mt-8 grid gap-3">
            @for (v of values; track v.title; let i = $index) {
              <li
                [appReveal]="i * 100"
                class="flex items-start gap-4 rounded-[5px] border border-white/25 bg-ink/75 p-5 text-bone shadow-xl shadow-black/40 backdrop-blur-xl transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-white/50 hover:shadow-2xl hover:shadow-black/50"
              >
                <span class="inline-flex size-11 shrink-0 items-center justify-center rounded-[5px] border border-signal/50 bg-signal/20 text-signal">
                  @switch (v.icon) {
                    @case ('sparkles') { <svg lucideSparkles class="size-5" aria-hidden="true"></svg> }
                    @case ('fingerprint') { <svg lucideFingerprint class="size-5" aria-hidden="true"></svg> }
                    @case ('shield') { <svg lucideShieldCheck class="size-5" aria-hidden="true"></svg> }
                  }
                </span>
                <div><h3 class="font-display text-2xl tracking-wide uppercase">{{ v.title }}</h3>
                <p class="mt-1 text-sm text-muted">{{ v.text }}</p></div>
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
    { icon: 'sparkles', title: 'Estilo', text: 'Diseños que se notan sin esforzarse.' },
    { icon: 'fingerprint', title: 'Personalidad', text: 'Cada gorra cuenta algo de quien la lleva.' },
    { icon: 'shield', title: 'Autenticidad', text: 'Ser tú, sin copiar a nadie.' },
  ];
}
