import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProductsService } from '../../core/services/products.service';
import { Collection, Product } from '../../models/product.model';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { Reveal } from '../../shared/directives/reveal';
import { swatchFor } from '../../shared/utils/color-swatches';

interface CollectionGroup {
  collection: Collection;
  products: Product[];
}

@Component({
  selector: 'app-catalog',
  imports: [ProductCard, Reveal, CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="catalogo" class="relative isolate overflow-hidden bg-ink py-20 sm:py-28">
      <div class="pointer-events-none absolute -top-24 -left-24 -z-10 size-96 rounded-full bg-signal/30 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute top-1/2 -right-32 -z-10 size-96 rounded-full bg-wa/20 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute -bottom-24 left-1/3 -z-10 size-96 rounded-full bg-storm/40 blur-3xl" aria-hidden="true"></div>
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div appReveal>
          <p class="mb-3 text-sm font-bold tracking-[0.3em] text-signal uppercase">Catálogo</p>
          <h2 class="font-display text-5xl uppercase sm:text-6xl">Colecciones</h2>
        </div>

        <div class="mt-12 grid gap-8 lg:grid-cols-[1fr_17rem] lg:items-start">
          <div class="min-w-0">
            @for (g of visible(); track g.collection.id; let first = $first) {
              <div [class]="first ? '' : 'mt-16'">
                <div appReveal class="grid gap-8 xl:grid-cols-[1fr_auto] xl:items-end">
                  <div>
                    <p class="text-sm font-bold tracking-[0.3em] text-muted uppercase">Colección</p>
                    <h3 class="font-display text-6xl leading-none uppercase sm:text-8xl">
                      {{ g.collection.name }}
                    </h3>
                    <p class="mt-4 max-w-md text-muted">{{ g.collection.description }}</p>
                  </div>

                  <ul class="grid grid-cols-3 divide-x divide-white/20 overflow-hidden rounded-xl border border-white/25 bg-white/10 backdrop-blur-xl" aria-label="Precios por cantidad">
                    @for (t of g.collection.priceTiers; track t.quantity) {
                      <li class="px-4 py-4 text-center">
                        <p class="font-display text-2xl text-signal sm:text-3xl">
                          {{ t.unitPrice | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}
                        </p>
                        <p class="mt-1 text-xs tracking-wider text-muted uppercase">
                          {{ t.quantity === 1 ? '1 gorra' : 'c/u desde ' + t.quantity }}
                        </p>
                      </li>
                    }
                  </ul>
                </div>

                <ul class="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  @for (p of g.products; track p.id; let i = $index) {
                    <li [appReveal]="(i % 3) * 80">
                      <app-product-card [product]="p" [collection]="g.collection" />
                    </li>
                  }
                </ul>
              </div>
            } @empty {
              <p class="rounded-xl border border-dashed border-white/20 p-10 text-center text-muted">
                No hay gorras con esos filtros.
                <button type="button" class="ml-1 font-semibold text-signal underline underline-offset-4 hover:opacity-70" (click)="clear()">
                  Limpiar filtros
                </button>
              </p>
            }
          </div>

          <!-- Panel de filtros (a la derecha en escritorio) -->
          <aside
            aria-label="Filtros del catálogo"
            class="order-first rounded-xl border border-white/25 bg-white/10 p-5 shadow-lg shadow-black/20 backdrop-blur-xl lg:sticky lg:top-24 lg:order-none"
          >
            <div class="flex items-baseline justify-between">
              <h3 class="font-display text-2xl tracking-wide uppercase">Filtrar</h3>
              <p class="text-xs text-muted" aria-live="polite">
                {{ total() }} {{ total() === 1 ? 'gorra' : 'gorras' }}
              </p>
            </div>

            <fieldset class="mt-5">
              <legend class="mb-3 text-xs font-bold tracking-widest text-muted uppercase">Colección</legend>
              <div class="flex flex-wrap gap-2 lg:flex-col">
                <button type="button" [class]="chip(active() === 'todas')" [attr.aria-pressed]="active() === 'todas'" (click)="active.set('todas')">
                  Todas
                </button>
                @for (g of groups(); track g.collection.id) {
                  <button
                    type="button"
                    [class]="chip(active() === g.collection.id)"
                    [attr.aria-pressed]="active() === g.collection.id"
                    (click)="active.set(g.collection.id)"
                  >
                    {{ g.collection.name }}
                  </button>
                }
              </div>
            </fieldset>

            <fieldset class="mt-6">
              <legend class="mb-3 text-xs font-bold tracking-widest text-muted uppercase">Color</legend>
              <div class="flex flex-wrap gap-2 lg:flex-col">
                @for (c of colors(); track c) {
                  <button
                    type="button"
                    [class]="chip(selectedColors().has(c))"
                    [attr.aria-pressed]="selectedColors().has(c)"
                    (click)="toggleColor(c)"
                  >
                    <span class="size-4 shrink-0 rounded-full border border-white/50" [style.background-color]="swatch(c)"></span>
                    {{ c }}
                  </button>
                }
              </div>
            </fieldset>

            @if (active() !== 'todas' || selectedColors().size) {
              <button
                type="button"
                class="mt-6 w-full rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold transition-all duration-300 ease-in-out hover:border-white/50 hover:bg-white/10 active:scale-95"
                (click)="clear()"
              >
                Limpiar filtros
              </button>
            }
          </aside>
        </div>
      </div>
    </section>
  `,
})
export class Catalog {
  private readonly service = inject(ProductsService);
  private readonly products = toSignal(this.service.getProducts(), { initialValue: [] as Product[] });
  private readonly collections = toSignal(this.service.getCollections(), {
    initialValue: [] as Collection[],
  });

  protected readonly active = signal<string>('todas');
  protected readonly selectedColors = signal<ReadonlySet<string>>(new Set());

  protected readonly groups = computed<CollectionGroup[]>(() =>
    this.collections()
      .map((collection) => ({
        collection,
        products: this.products().filter((p) => p.collectionId === collection.id),
      }))
      .filter((g) => g.products.length),
  );

  /** Colores disponibles, en orden de aparición. */
  protected readonly colors = computed(() => [
    ...new Set(this.products().flatMap((p) => p.colorNames)),
  ]);

  protected readonly visible = computed<CollectionGroup[]>(() => {
    const colors = this.selectedColors();
    return this.groups()
      .filter((g) => this.active() === 'todas' || g.collection.id === this.active())
      .map((g) => ({
        ...g,
        products: colors.size
          ? g.products.filter((p) => p.colorNames.some((c) => colors.has(c)))
          : g.products,
      }))
      .filter((g) => g.products.length);
  });

  protected readonly total = computed(() =>
    this.visible().reduce((sum, g) => sum + g.products.length, 0),
  );

  protected swatch = swatchFor;

  protected toggleColor(name: string): void {
    const next = new Set(this.selectedColors());
    if (!next.delete(name)) next.add(name);
    this.selectedColors.set(next);
  }

  protected clear(): void {
    this.active.set('todas');
    this.selectedColors.set(new Set());
  }

  protected chip(on: boolean): string {
    return (
      'inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold tracking-wider uppercase transition-all duration-300 ease-in-out active:scale-95 lg:w-full ' +
      (on
        ? 'border-signal bg-signal/30 text-white'
        : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/15')
    );
  }
}
