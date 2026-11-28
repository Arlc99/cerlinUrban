import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProductsService } from '../../core/services/products.service';
import { Collection, Product } from '../../models/product.model';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { Reveal } from '../../shared/directives/reveal';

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

        @if (groups().length > 1) {
          <div class="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar por colección">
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
        }

        @for (g of visible(); track g.collection.id) {
          <div class="mt-14">
            <div appReveal class="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p class="text-sm font-bold tracking-[0.3em] text-muted uppercase">Colección</p>
                <h3 class="font-display text-6xl leading-none uppercase sm:text-8xl">
                  {{ g.collection.name }}
                </h3>
                <p class="mt-4 max-w-md text-muted">{{ g.collection.description }}</p>
              </div>

              <ul class="grid grid-cols-3 divide-x divide-white/20 overflow-hidden rounded-xl border border-white/25 bg-white/10 backdrop-blur-xl" aria-label="Precios por cantidad">
                @for (t of g.collection.priceTiers; track t.quantity) {
                  <li class="px-5 py-4 text-center">
                    <p class="font-display text-3xl text-signal">
                      {{ t.unitPrice | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}
                    </p>
                    <p class="mt-1 text-xs tracking-wider text-muted uppercase">
                      {{ t.quantity === 1 ? '1 gorra' : 'c/u desde ' + t.quantity }}
                    </p>
                  </li>
                }
              </ul>
            </div>

            <ul class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              @for (p of g.products; track p.id; let i = $index) {
                <li [appReveal]="(i % 4) * 80">
                  <app-product-card [product]="p" [collection]="g.collection" />
                </li>
              }
            </ul>
          </div>
        } @empty {
          <p class="mt-10 border border-dashed border-white/20 p-10 text-center text-muted">
            Pronto tendremos nuevas colecciones.
          </p>
        }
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

  protected readonly groups = computed<CollectionGroup[]>(() =>
    this.collections()
      .map((collection) => ({
        collection,
        products: this.products().filter((p) => p.collectionId === collection.id),
      }))
      .filter((g) => g.products.length),
  );

  protected readonly visible = computed(() =>
    this.active() === 'todas'
      ? this.groups()
      : this.groups().filter((g) => g.collection.id === this.active()),
  );

  protected chip(on: boolean): string {
    return (
      'rounded-xl border px-5 py-3 text-sm font-bold shadow-lg shadow-black/20 backdrop-blur-xl hover:-translate-y-1 hover:shadow-xl active:scale-95 tracking-wider uppercase transition-all duration-300 ease-in-out ' +
      (on
        ? 'border-signal bg-signal/90 text-ink'
        : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/15')
    );
  }
}
