import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideCircleAlert, LucideCircleCheck, LucideClock } from '@lucide/angular';
import { CartService } from '../../core/services/cart.service';

type Outcome = 'approved' | 'pending' | 'failure' | 'unknown';

/** Mercado Pago vuelve a esta página con `status` (o `collection_status`) en la dirección. */
@Component({
  selector: 'app-payment-result',
  imports: [RouterLink, LucideCircleAlert, LucideCircleCheck, LucideClock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-ink px-4 pt-24 pb-16">
      <div class="pointer-events-none absolute top-1/3 left-1/2 -z-10 size-96 -translate-x-1/2 rounded-full blur-3xl" [class]="glow()" aria-hidden="true"></div>
      <div class="w-full max-w-lg rounded-xl border border-white/25 bg-white/10 p-8 text-center shadow-2xl shadow-black/40 backdrop-blur-xl" role="status">
        @switch (outcome()) {
          @case ('approved') {
            <svg lucideCircleCheck class="mx-auto size-16 text-wa" aria-hidden="true"></svg>
            <h1 class="mt-4 font-display text-4xl uppercase">¡Pago recibido!</h1>
            <p class="mt-3 text-muted">Gracias por tu compra. Te escribiremos para coordinar la entrega de tu pedido.</p>
          }
          @case ('pending') {
            <svg lucideClock class="mx-auto size-16 text-signal" aria-hidden="true"></svg>
            <h1 class="mt-4 font-display text-4xl uppercase">Pago pendiente</h1>
            <p class="mt-3 text-muted">Mercado Pago aún está procesando tu pago. Cuando se confirme te avisaremos.</p>
          }
          @case ('failure') {
            <svg lucideCircleAlert class="mx-auto size-16 text-red-400" aria-hidden="true"></svg>
            <h1 class="mt-4 font-display text-4xl uppercase">No se pudo completar el pago</h1>
            <p class="mt-3 text-muted">No se hizo ningún cobro. Tu carrito sigue guardado: puedes intentarlo de nuevo.</p>
          }
          @default {
            <h1 class="font-display text-4xl uppercase">Estado del pago</h1>
            <p class="mt-3 text-muted">No encontramos información de un pago reciente.</p>
          }
        }
        <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          @if (outcome() === 'failure') {
            <a routerLink="/pago" class="rounded-xl border border-signal/60 bg-signal/30 px-6 py-3 font-bold tracking-wider text-white uppercase transition-all duration-300 hover:-translate-y-1 hover:bg-signal/50">Intentar de nuevo</a>
          }
          <a routerLink="/" class="rounded-xl border border-white/30 bg-white/10 px-6 py-3 font-bold tracking-wider uppercase transition-all duration-300 hover:-translate-y-1 hover:bg-white/20">Volver a la tienda</a>
        </div>
      </div>
    </section>
  `,
})
export class PaymentResult {
  private readonly cart = inject(CartService);
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap);

  protected outcome(): Outcome {
    const raw = (this.params()?.get('status') ?? this.params()?.get('collection_status') ?? '').toLowerCase();
    if (raw === 'approved' || raw === 'success') return 'approved';
    if (raw === 'pending' || raw === 'in_process') return 'pending';
    if (raw === 'failure' || raw === 'rejected' || raw === 'cancelled') return 'failure';
    return 'unknown';
  }

  protected glow(): string {
    const o = this.outcome();
    return o === 'approved' ? 'bg-wa/25' : o === 'failure' ? 'bg-red-500/20' : 'bg-signal/25';
  }

  constructor() {
    // El pedido ya está pagado: se vacía el carrito.
    effect(() => {
      if (this.params() && this.outcome() === 'approved') this.cart.clear();
    });
  }
}
