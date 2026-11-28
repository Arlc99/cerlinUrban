import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideHeart, LucideMessageSquare, LucideSend, LucideShoppingBag, LucideX } from '@lucide/angular';
import { CartService } from '../../../core/services/cart.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { ProductDetailService } from '../../../core/services/product-detail.service';
import { ProductsService } from '../../../core/services/products.service';
import { ReviewsService } from '../../../core/services/reviews.service';
import { WhatsappService } from '../../../core/services/whatsapp.service';
import { Product } from '../../../models/product.model';
import { swatchFor } from '../../utils/color-swatches';
import { CapIllustration } from '../cap-illustration/cap-illustration';
import { StarRating } from '../star-rating/star-rating';
import { WhatsappIcon } from '../whatsapp-icon/whatsapp-icon';

@Component({
  selector: 'app-product-modal',
  imports: [
    CapIllustration,
    CurrencyPipe,
    DatePipe,
    LucideHeart,
    LucideMessageSquare,
    LucideSend,
    LucideShoppingBag,
    LucideX,
    StarRating,
    WhatsappIcon,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'detail.close()' },
  template: `
    @if (detail.current(); as d) {
      <div class="fixed inset-0 z-[55] overflow-y-auto" role="dialog" aria-modal="true" [attr.aria-label]="'Detalle de ' + d.product.name">
        <button
          type="button"
          class="fixed inset-0 size-full cursor-default bg-black/70 backdrop-blur-sm"
          aria-label="Cerrar detalle"
          (click)="detail.close()"
        ></button>

        <div class="pointer-events-none relative mx-auto flex min-h-full max-w-5xl items-start px-3 py-6 sm:px-6 sm:py-12">
          <article class="pointer-events-auto w-full rounded-xl border border-white/25 bg-ink/95 shadow-2xl shadow-black/60 backdrop-blur-xl">
            <header class="flex items-center justify-between border-b border-white/15 px-5 py-4">
              <p class="text-xs font-bold tracking-[0.3em] text-signal uppercase">{{ d.collection.name }}</p>
              <button
                type="button"
                class="inline-flex size-10 items-center justify-center rounded-xl border border-white/20 transition-all duration-300 ease-in-out hover:border-white/50 hover:bg-white/10 active:scale-95"
                aria-label="Cerrar detalle"
                (click)="detail.close()"
              >
                <svg lucideX class="size-5" aria-hidden="true"></svg>
              </button>
            </header>

            <div class="grid gap-6 p-5 md:grid-cols-2 md:p-6">
              <!-- Foto -->
              <div class="relative aspect-[4/5] overflow-hidden rounded-xl bg-bone shadow-xl shadow-black/40">
                @if (d.product.image; as src) {
                  <img [src]="src" [alt]="d.product.imageAlt ?? 'Gorra ' + d.product.name" width="640" height="800" class="size-full object-cover" />
                } @else {
                  <div class="flex size-full items-center justify-center p-8">
                    <app-cap-illustration class="w-full" [body]="d.product.colors.body" [brim]="d.product.colors.brim" [accent]="d.product.colors.accent" [label]="'Gorra ' + d.product.name" />
                  </div>
                }
                <button
                  type="button"
                  class="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-xl border border-white/30 bg-ink/60 backdrop-blur-xl transition-all duration-300 ease-in-out hover:scale-110 active:scale-90"
                  [attr.aria-pressed]="liked()"
                  [attr.aria-label]="liked() ? 'Quitar me gusta' : 'Me gusta'"
                  (click)="favorites.toggle(d.product.id)"
                >
                  <svg lucideHeart [class]="liked() ? 'size-6 fill-signal text-signal' : 'size-6 text-white'" aria-hidden="true"></svg>
                </button>
              </div>

              <!-- Información -->
              <div class="flex flex-col gap-5">
                <div>
                  <h2 class="font-display text-5xl leading-none uppercase">{{ d.product.name }}</h2>
                  <div class="mt-3 flex items-center gap-2 text-sm">
                    <app-star-rating [value]="summary().average" />
                    <span class="text-muted">
                      {{ summary().count ? summary().average.toFixed(1) + ' (' + summary().count + ')' : 'Sin calificaciones' }}
                    </span>
                  </div>
                  <p class="mt-3 text-muted">{{ d.product.description }}</p>
                </div>

                <!-- Precios -->
                <ul class="grid grid-cols-3 divide-x divide-white/20 overflow-hidden rounded-xl border border-white/20 bg-white/5 text-center" aria-label="Precios por cantidad">
                  @for (t of d.collection.priceTiers; track t.quantity) {
                    <li class="px-2 py-3">
                      <p class="font-display text-2xl text-signal">{{ t.unitPrice | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</p>
                      <p class="mt-0.5 text-xs text-muted">{{ t.quantity === 1 ? '1 und' : t.quantity + ' o más' }}</p>
                    </li>
                  }
                </ul>

                <!-- Colores de esta gorra -->
                <p class="text-sm">
                  <span class="text-muted">Colores: </span>
                  <span class="font-semibold">{{ d.product.colorNames.join(' · ') }}</span>
                </p>

                <!-- Filtro de colores + otras gorras de la colección -->
                <fieldset>
                  <legend class="mb-2 text-xs font-bold tracking-widest text-muted uppercase">Ver por color</legend>
                  <div class="flex flex-wrap gap-2">
                    <button type="button" [class]="chip(colorFilter() === null)" [attr.aria-pressed]="colorFilter() === null" (click)="colorFilter.set(null)">Todos</button>
                    @for (c of colors(); track c) {
                      <button type="button" [class]="chip(colorFilter() === c)" [attr.aria-pressed]="colorFilter() === c" (click)="colorFilter.set(c)">
                        <span class="size-3.5 shrink-0 rounded-full border border-white/50" [style.background-color]="swatch(c)"></span>
                        {{ c }}
                      </button>
                    }
                  </div>
                  <ul class="mt-3 flex gap-2 overflow-x-auto pb-1">
                    @for (p of siblings(); track p.id) {
                      <li class="shrink-0">
                        <button
                          type="button"
                          class="block size-16 overflow-hidden rounded-lg border-2 bg-bone transition-all duration-300 ease-in-out hover:-translate-y-0.5 active:scale-95"
                          [class]="p.id === d.product.id ? 'border-signal' : 'border-white/20 hover:border-white/60'"
                          [attr.aria-label]="'Ver ' + p.name"
                          [attr.aria-current]="p.id === d.product.id"
                          (click)="select(p)"
                        >
                          @if (p.image; as src) {
                            <img [src]="src" [alt]="p.imageAlt ?? p.name" width="64" height="64" class="size-full object-cover" />
                          } @else {
                            <span class="block size-full" [style.background-color]="p.colors.body"></span>
                          }
                        </button>
                      </li>
                    } @empty {
                      <li class="text-sm text-muted">No hay gorras de ese color en esta colección.</li>
                    }
                  </ul>
                </fieldset>

                <!-- Acciones -->
                <div class="mt-auto flex flex-col gap-2">
                  <button
                    type="button"
                    class="inline-flex items-center justify-center gap-2 rounded-xl border border-signal/50 bg-signal/30 px-5 py-4 font-bold tracking-wider text-white uppercase shadow-lg shadow-black/20 backdrop-blur-xl transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-signal hover:bg-signal/50 hover:shadow-xl hover:shadow-black/30 active:scale-95"
                    (click)="addToCart(d.product)"
                  >
                    <svg lucideShoppingBag class="size-5" aria-hidden="true"></svg>
                    Mandar al carrito
                  </button>
                  <a
                    [href]="wa.productLink(d.product, d.collection.name)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center justify-center gap-2 rounded-xl border border-wa/50 bg-wa/30 px-5 py-3.5 text-sm font-bold tracking-wider text-white uppercase shadow-lg shadow-black/20 backdrop-blur-xl transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-wa hover:bg-wa/50 active:scale-95"
                  >
                    <app-whatsapp-icon class="size-4" />
                    Consultar por WhatsApp
                  </a>
                </div>
              </div>
            </div>

            <!-- Comentarios y calificación -->
            <section class="border-t border-white/15 p-5 md:p-6" aria-labelledby="titulo-opiniones">
              <h3 id="titulo-opiniones" class="flex items-center gap-2 font-display text-3xl tracking-wide uppercase">
                <svg lucideMessageSquare class="size-6 text-signal" aria-hidden="true"></svg>
                Opiniones
              </h3>

              <div class="mt-5 grid gap-6 md:grid-cols-[1fr_1.2fr]">
                <form
                  class="space-y-3 rounded-xl border border-white/20 bg-white/10 p-4 shadow-lg shadow-black/30 backdrop-blur-xl"
                  (submit)="$event.preventDefault(); submit(d.product.id)"
                >
                  <p class="text-sm font-semibold">Deja tu calificación</p>
                  <app-star-rating [value]="rating()" [interactive]="true" size="size-7" (changed)="rating.set($event)" />

                  <label class="block text-xs font-bold tracking-widest text-muted uppercase" for="rev-nombre">Nombre</label>
                  <input
                    id="rev-nombre"
                    type="text"
                    maxlength="40"
                    autocomplete="given-name"
                    class="w-full rounded-lg border border-white/20 bg-ink/60 px-3 py-2.5 text-sm text-bone placeholder:text-muted focus:border-signal focus:outline-none"
                    placeholder="Tu nombre"
                    [value]="name()"
                    (input)="name.set($any($event.target).value)"
                  />

                  <label class="block text-xs font-bold tracking-widest text-muted uppercase" for="rev-comentario">Comentario</label>
                  <textarea
                    id="rev-comentario"
                    rows="3"
                    maxlength="400"
                    class="w-full resize-none rounded-lg border border-white/20 bg-ink/60 px-3 py-2.5 text-sm text-bone placeholder:text-muted focus:border-signal focus:outline-none"
                    placeholder="¿Qué te pareció la gorra?"
                    [value]="comment()"
                    (input)="comment.set($any($event.target).value)"
                  ></textarea>

                  <button
                    type="submit"
                    class="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold tracking-wider uppercase transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/20 active:scale-95 disabled:pointer-events-none disabled:opacity-40"
                    [disabled]="!canSubmit()"
                  >
                    <svg lucideSend class="size-4" aria-hidden="true"></svg>
                    Publicar opinión
                  </button>
                  <p class="text-xs text-muted">Las opiniones se guardan solo en este navegador por ahora.</p>
                </form>

                <ul class="max-h-80 space-y-3 overflow-y-auto pr-1">
                  @for (r of reviews(); track r.id) {
                    <li class="rounded-xl border border-white/20 bg-white/5 p-4">
                      <div class="flex items-center justify-between gap-2">
                        <p class="font-semibold">{{ r.name }}</p>
                        <p class="text-xs text-muted">{{ r.date | date: 'mediumDate' }}</p>
                      </div>
                      <app-star-rating class="mt-1 block" [value]="r.rating" />
                      <p class="mt-2 text-sm text-muted">{{ r.comment }}</p>
                    </li>
                  } @empty {
                    <li class="rounded-xl border border-dashed border-white/20 p-6 text-center text-sm text-muted">
                      Aún no hay opiniones de esta gorra. ¡Sé la primera persona en opinar!
                    </li>
                  }
                </ul>
              </div>
            </section>
          </article>
        </div>
      </div>
    }
  `,
})
export class ProductModal {
  protected readonly detail = inject(ProductDetailService);
  protected readonly favorites = inject(FavoritesService);
  protected readonly reviewsService = inject(ReviewsService);
  protected readonly cart = inject(CartService);
  protected readonly wa = inject(WhatsappService);
  private readonly products = toSignal(inject(ProductsService).getProducts(), {
    initialValue: [] as Product[],
  });

  protected readonly colorFilter = signal<string | null>(null);
  protected readonly rating = signal(0);
  protected readonly name = signal('');
  protected readonly comment = signal('');

  private readonly inCollection = computed(() => {
    const d = this.detail.current();
    return d ? this.products().filter((p) => p.collectionId === d.collection.id) : [];
  });

  protected readonly colors = computed(() => [...new Set(this.inCollection().flatMap((p) => p.colorNames))]);

  protected readonly siblings = computed(() => {
    const c = this.colorFilter();
    return c ? this.inCollection().filter((p) => p.colorNames.includes(c)) : this.inCollection();
  });

  protected readonly liked = computed(() => {
    const d = this.detail.current();
    return d ? this.favorites.liked().has(d.product.id) : false;
  });

  protected readonly summary = computed(() => {
    const d = this.detail.current();
    return d ? this.reviewsService.summary(d.product.id) : { average: 0, count: 0 };
  });

  protected readonly reviews = computed(() => {
    const d = this.detail.current();
    this.reviewsService.reviews();
    return d ? this.reviewsService.forProduct(d.product.id) : [];
  });

  protected readonly canSubmit = computed(
    () => this.rating() > 0 && this.name().trim().length > 0 && this.comment().trim().length > 0,
  );

  protected swatch = swatchFor;

  constructor() {
    // Bloquea el scroll de la página mientras el detalle está abierto y reinicia el formulario al cambiar de gorra.
    effect(() => {
      const open = this.detail.current() !== null;
      document.body.style.overflow = open ? 'hidden' : '';
    });
    effect(() => {
      this.detail.current()?.product.id;
      this.rating.set(0);
      this.comment.set('');
    });
  }

  protected select(p: Product): void {
    const d = this.detail.current();
    if (d) this.detail.open(p, d.collection);
  }

  protected addToCart(p: Product): void {
    const d = this.detail.current();
    if (!d) return;
    this.detail.close();
    this.cart.add(p, d.collection);
  }

  protected submit(productId: string): void {
    if (!this.canSubmit()) return;
    this.reviewsService.add(productId, this.name(), this.rating(), this.comment());
    this.rating.set(0);
    this.comment.set('');
  }

  protected chip(on: boolean): string {
    return (
      'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold tracking-wider uppercase transition-all duration-300 ease-in-out active:scale-95 ' +
      (on ? 'border-signal bg-signal/30 text-white' : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/15')
    );
  }
}
