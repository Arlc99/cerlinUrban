import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { WhatsappIcon } from '../whatsapp-icon/whatsapp-icon';
import { LucideHeart, LucideShoppingBag } from '@lucide/angular';
import { FavoritesService } from '../../../core/services/favorites.service';
import { ProductDetailService } from '../../../core/services/product-detail.service';
import { ReviewsService } from '../../../core/services/reviews.service';
import { StarRating } from '../star-rating/star-rating';
import { CartService } from '../../../core/services/cart.service';
import { WhatsappService } from '../../../core/services/whatsapp.service';
import { Collection, Product } from '../../../models/product.model';
import { CapIllustration } from '../cap-illustration/cap-illustration';

@Component({
  selector: 'app-product-card',
  imports: [CapIllustration, CurrencyPipe, WhatsappIcon, LucideShoppingBag, LucideHeart, StarRating],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="group flex h-full flex-col overflow-hidden rounded-xl border border-white/25 bg-white/10 shadow-xl shadow-black/30 backdrop-blur-xl transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-white/50"
    >
      <div class="relative aspect-[4/5] overflow-hidden bg-bone">
        @if (product().image; as src) {
          <img
            [src]="src"
            [alt]="product().imageAlt ?? 'Gorra ' + product().name"
            width="640"
            height="800"
            loading="lazy"
            class="size-full object-cover transition duration-500 group-hover:scale-105"
          />
        } @else {
          <div class="flex size-full items-center justify-center p-6">
            <app-cap-illustration
              class="w-full transition duration-500 group-hover:-rotate-3 group-hover:scale-110"
              [body]="product().colors.body"
              [brim]="product().colors.brim"
              [accent]="product().colors.accent"
              [label]="'Gorra ' + product().name"
            />
          </div>
        }
        <button
          type="button"
          class="absolute inset-0 size-full cursor-pointer"
          [attr.aria-label]="'Ver detalle de ' + product().name"
          (click)="detail.open(product(), collection())"
        ></button>
        <button
          type="button"
          class="absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-xl border border-white/30 bg-ink/60 backdrop-blur-xl transition-all duration-300 ease-in-out hover:scale-110 active:scale-90"
          [attr.aria-pressed]="favorites.isLiked(product().id)"
          [attr.aria-label]="favorites.isLiked(product().id) ? 'Quitar me gusta' : 'Me gusta'"
          (click)="favorites.toggle(product().id)"
        >
          <svg lucideHeart [class]="favorites.isLiked(product().id) ? 'size-5 fill-signal text-signal' : 'size-5 text-white'" aria-hidden="true"></svg>
        </button>
        @if (product().isNew) {
          <span
            class="pointer-events-none absolute top-3 left-3 bg-signal px-2 py-1 text-xs font-bold tracking-wider text-ink uppercase"
            >Nuevo</span
          >
        }
      </div>

      <div class="flex flex-1 flex-col gap-4 border-t border-white/20 p-5">
        <div>
          <h3 class="font-display text-2xl leading-none tracking-wide uppercase">
            <button type="button" class="text-left uppercase transition-all duration-300 ease-in-out hover:text-signal" (click)="detail.open(product(), collection())">{{ product().name }}</button>
          </h3>
          <div class="mt-2 flex items-center gap-2 text-xs text-muted">
            <app-star-rating [value]="summary().average" />
            {{ summary().count ? summary().average.toFixed(1) + ' (' + summary().count + ')' : 'Sin calificaciones' }}
          </div>
          <p class="mt-2 text-sm text-muted">{{ product().description }}</p>
        </div>

        <p class="text-sm">
          <span class="text-muted">Colores: </span>
          <span class="font-semibold">{{ product().colorNames.join(' · ') }}</span>
        </p>

        <ul class="grid grid-cols-3 divide-x divide-white/20 overflow-hidden rounded-xl border border-white/20 bg-white/5 text-center" aria-label="Precios por cantidad">
          @for (t of collection().priceTiers; track t.quantity) {
            <li class="py-2">
              <p class="text-xs text-muted">{{ t.quantity }} {{ t.quantity === 1 ? 'und' : 'o más' }}</p>
              <p class="font-semibold text-signal">
                {{ t.unitPrice | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}
              </p>
            </li>
          }
        </ul>

        <div class="mt-auto flex flex-col gap-2">
          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-bold tracking-wider text-white uppercase shadow-lg shadow-black/20 backdrop-blur-xl transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-white/50 hover:bg-white/20 hover:shadow-xl hover:shadow-black/30 active:scale-95"
            (click)="cart.add(product(), collection())"
          >
            <svg lucideShoppingBag class="size-4" aria-hidden="true"></svg>
            Agregar al carrito
          </button>
          <a
          [href]="wa.productLink(product(), collection().name)"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center justify-center gap-2 rounded-xl border border-wa/50 bg-wa/30 text-white shadow-lg shadow-black/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 active:scale-95 px-5 py-3.5 text-sm font-bold backdrop-blur-xl tracking-wider uppercase transition-all duration-300 ease-in-out hover:border-wa hover:bg-wa/50"
        >
          <app-whatsapp-icon class="size-4" />
          Consultar por WhatsApp
        </a>
        </div>
      </div>
    </article>
  `,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly collection = input.required<Collection>();
  protected readonly wa = inject(WhatsappService);
  protected readonly cart = inject(CartService);
  protected readonly detail = inject(ProductDetailService);
  protected readonly favorites = inject(FavoritesService);
  private readonly reviews = inject(ReviewsService);
  protected readonly summary = computed(() => this.reviews.summary(this.product().id));
}
