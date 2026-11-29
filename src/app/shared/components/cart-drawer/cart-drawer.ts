import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideMinus, LucidePlus, LucideShoppingBag, LucideTrash2, LucideX } from '@lucide/angular';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { WhatsappIcon } from '../whatsapp-icon/whatsapp-icon';

@Component({
  selector: 'app-cart-drawer',
  imports: [RouterLink, CurrencyPipe, LucideMinus, LucidePlus, LucideShoppingBag, LucideTrash2, LucideX, WhatsappIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'cart.open.set(false)' },
  template: `
    @if (cart.open()) {
      <div class="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Carrito de compras">
        <button
          type="button"
          class="absolute inset-0 size-full cursor-default bg-black/60 backdrop-blur-sm"
          aria-label="Cerrar carrito"
          (click)="cart.open.set(false)"
        ></button>

        <aside
          class="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-white/20 bg-ink/95 shadow-2xl shadow-black/60 backdrop-blur-xl"
        >
          <header class="flex items-center justify-between border-b border-white/15 px-5 py-4">
            <h2 class="flex items-center gap-2 font-display text-3xl tracking-wide uppercase">
              <svg lucideShoppingBag class="size-6 text-signal" aria-hidden="true"></svg>
              Tu carrito
            </h2>
            <button
              type="button"
              class="inline-flex size-10 items-center justify-center rounded-xl border border-white/20 transition-all duration-300 ease-in-out hover:border-white/50 hover:bg-white/10 active:scale-95"
              aria-label="Cerrar carrito"
              (click)="cart.open.set(false)"
            >
              <svg lucideX class="size-5" aria-hidden="true"></svg>
            </button>
          </header>

          @if (cart.priced().length) {
            <ul class="flex-1 space-y-3 overflow-y-auto p-5">
              @for (l of cart.priced(); track l.product.id) {
                <li class="flex gap-3 rounded-xl border border-white/20 bg-white/10 p-3 shadow-lg shadow-black/30">
                  <div class="size-20 shrink-0 overflow-hidden rounded-lg bg-bone">
                    @if (l.product.image; as src) {
                      <img [src]="src" [alt]="l.product.imageAlt ?? 'Gorra ' + l.product.name" width="80" height="80" class="size-full object-cover" />
                    }
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-start justify-between gap-2">
                      <div class="min-w-0">
                        <p class="truncate font-display text-xl tracking-wide uppercase">{{ l.product.name }}</p>
                        <p class="truncate text-xs text-muted">
                          {{ l.collection.name }} · {{ l.product.colorNames.join(' · ') }}
                        </p>
                      </div>
                      <button
                        type="button"
                        class="shrink-0 text-muted transition-all duration-300 ease-in-out hover:text-signal"
                        [attr.aria-label]="'Quitar ' + l.product.name"
                        (click)="cart.remove(l.product.id)"
                      >
                        <svg lucideTrash2 class="size-4" aria-hidden="true"></svg>
                      </button>
                    </div>
                    <div class="mt-3 flex items-center justify-between">
                      <div class="inline-flex items-center rounded-lg border border-white/20">
                        <button
                          type="button"
                          class="inline-flex size-8 items-center justify-center transition-all duration-300 hover:bg-white/10 active:scale-90"
                          aria-label="Quitar una unidad"
                          (click)="cart.setQty(l.product.id, l.qty - 1)"
                        >
                          <svg lucideMinus class="size-4" aria-hidden="true"></svg>
                        </button>
                        <span class="w-8 text-center text-sm font-semibold" aria-live="polite">{{ l.qty }}</span>
                        <button
                          type="button"
                          class="inline-flex size-8 items-center justify-center transition-all duration-300 hover:bg-white/10 active:scale-90"
                          aria-label="Agregar una unidad"
                          (click)="cart.setQty(l.product.id, l.qty + 1)"
                        >
                          <svg lucidePlus class="size-4" aria-hidden="true"></svg>
                        </button>
                      </div>
                      <p class="text-right">
                        <span class="block text-xs text-muted">{{ l.unit | currency: 'COP' : 'symbol-narrow' : '1.0-0' }} c/u</span>
                        <span class="font-semibold text-signal">{{ l.subtotal | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</span>
                      </p>
                    </div>
                  </div>
                </li>
              }
            </ul>

            <footer class="space-y-3 border-t border-white/15 p-5">
              @for (hint of hints(); track hint) {
                <p class="rounded-lg border border-signal/40 bg-signal/10 px-3 py-2 text-xs">{{ hint }}</p>
              }
              <div class="flex items-baseline justify-between">
                <span class="text-sm text-muted">Total</span>
                <span class="font-display text-4xl text-signal">
                  {{ cart.total() | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}
                </span>
              </div>
              <a
                routerLink="/pago"
                class="flex items-center justify-center gap-2 rounded-xl border border-white/40 bg-[#009ee3] px-5 py-4 font-bold tracking-wide text-white shadow-lg shadow-black/30 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:bg-[#0b8ccc] active:scale-95"
                (click)="cart.open.set(false)"
              >
                Pagar con Mercado Pago
              </a>
              <a
                [href]="cart.checkoutLink()"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center justify-center gap-2 rounded-xl border border-wa/50 bg-wa/30 px-5 py-4 font-bold tracking-wider text-white uppercase shadow-lg shadow-black/20 backdrop-blur-xl transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-wa hover:bg-wa/50 hover:shadow-xl hover:shadow-black/30 active:scale-95"
              >
                <app-whatsapp-icon class="size-5" />
                Enviar pedido por WhatsApp
              </a>
              <button
                type="button"
                class="w-full text-center text-xs text-muted underline underline-offset-4 transition-all duration-300 hover:text-signal"
                (click)="cart.clear()"
              >
                Vaciar carrito
              </button>
            </footer>
          } @else {
            <div class="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-muted">
              <svg lucideShoppingBag class="size-12" aria-hidden="true"></svg>
              <p>Tu carrito está vacío.</p>
              <a
                href="#catalogo"
                class="rounded-xl border border-white/20 px-5 py-3 text-sm font-bold tracking-wider text-bone uppercase transition-all duration-300 ease-in-out hover:border-white/50 hover:bg-white/10"
                (click)="cart.open.set(false)"
                >Ver colección</a
              >
            </div>
          }
        </aside>
      </div>
    }
  `,
})
export class CartDrawer {
  protected readonly cart = inject(CartService);

  /** Avisos de ahorro: cuántas gorras faltan para el siguiente precio por colección. */
  protected hints(): string[] {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const l of this.cart.priced()) {
      if (seen.has(l.collection.id)) continue;
      seen.add(l.collection.id);
      const next = this.cart.nextTier(l.collection);
      if (next) {
        out.push(
          `Agrega ${next.missing} más de ${l.collection.name} y pagas $${next.unitPrice.toLocaleString('es-CO')} c/u.`,
        );
      }
    }
    return out;
  }
}
