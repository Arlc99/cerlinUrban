import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideArrowUpRight } from '@lucide/angular';
import { ProductsService } from '../../core/services/products.service';
import { WhatsappService } from '../../core/services/whatsapp.service';
import { Collection, Product } from '../../models/product.model';
import { CapIllustration } from '../../shared/components/cap-illustration/cap-illustration';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-featured',
  imports: [CapIllustration, LucideArrowUpRight, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items().length) {
      <section aria-labelledby="destacados-titulo" class="overflow-hidden bg-ink-2 py-20 sm:py-28">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2
            id="destacados-titulo"
            appReveal
            class="font-display text-5xl leading-none uppercase sm:text-7xl lg:text-8xl"
          >
            Encuentra tu<br /><span class="text-signal">próximo estilo</span>
          </h2>

          <ul class="mt-12 grid gap-4 md:grid-cols-3">
            @for (p of items(); track p.id; let i = $index) {
              <li [appReveal]="i * 120">
                <a
                  [href]="wa.productLink(p, collectionName(p.collectionId))"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-xl p-6 transition-all duration-300 ease-in-out hover:-translate-y-1 md:aspect-[4/5]"
                  [style.background-color]="p.colors.body"
                  [style.color]="p.image ? '#f1ede4' : textOn(p.colors.body)"
                  [attr.aria-label]="'Consultar por ' + p.name"
                >
                  <div class="relative z-10 flex items-start justify-between">
                    <span class="font-display text-3xl tracking-wide uppercase">{{ p.name }}</span>
                    <svg
                      lucideArrowUpRight
                      class="size-7 transition-all duration-300 ease-in-out group-hover:translate-x-1 group-hover:-translate-y-1"
                      aria-hidden="true"
                    ></svg>
                  </div>
                  @if (p.image; as src) {
                    <img
                      [src]="src"
                      [alt]="p.imageAlt ?? 'Gorra ' + p.name"
                      width="640"
                      height="640"
                      loading="lazy"
                      class="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div
                      class="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/70"
                      aria-hidden="true"
                    ></div>
                  } @else {
                    <app-cap-illustration
                      class="w-full scale-110 transition duration-500 group-hover:-rotate-3 group-hover:scale-125"
                      [body]="p.colors.body"
                      [brim]="p.colors.brim"
                      [accent]="p.colors.accent"
                      [flat]="p.brim === 'flat'"
                      [label]="'Gorra ' + p.name"
                    />
                  }
                  <p class="relative z-10 text-sm font-bold tracking-widest uppercase">
                    {{ p.isNew ? 'Nuevo · ' : '' }}{{ p.colorNames.join(' · ') }}
                  </p>
                </a>
              </li>
            }
          </ul>

          <a
            href="#catalogo"
            appReveal
            class="mt-10 inline-block border-b-2 border-signal pb-1 font-bold tracking-wider uppercase transition-all duration-300 ease-in-out hover:text-signal"
            >Ver toda la colección</a
          >
        </div>
      </section>
    }
  `,
})
export class Featured {
  protected readonly wa = inject(WhatsappService);
  protected readonly items = toSignal(inject(ProductsService).getFeatured(), {
    initialValue: [] as Product[],
  });

  private readonly collections = toSignal(inject(ProductsService).getCollections(), {
    initialValue: [] as Collection[],
  });

  protected collectionName(id: string): string | undefined {
    return this.collections().find((c) => c.id === id)?.name;
  }

  /** Texto negro o blanco según la luminosidad del fondo. */
  protected textOn(hex: string): string {
    const n = parseInt(hex.slice(1), 16);
    const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return lum > 0.55 ? '#0c0c0d' : '#f1ede4';
  }
}
