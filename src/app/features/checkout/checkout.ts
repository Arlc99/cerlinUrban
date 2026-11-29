import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideLock, LucideShieldCheck, LucideShoppingBag } from '@lucide/angular';
import { CartService } from '../../core/services/cart.service';
import { Payer, PaymentError, PaymentService } from '../../core/services/payment.service';
import { WhatsappService } from '../../core/services/whatsapp.service';
import { WhatsappIcon } from '../../shared/components/whatsapp-icon/whatsapp-icon';

const DEPARTMENTS = ['Amazonas','Antioquia','Arauca','Atlántico','Bogotá D.C.','Bolívar','Boyacá','Caldas','Caquetá','Casanare','Cauca','Cesar','Chocó','Córdoba','Cundinamarca','Guainía','Guaviare','Huila','La Guajira','Magdalena','Meta','Nariño','Norte de Santander','Putumayo','Quindío','Risaralda','San Andrés y Providencia','Santander','Sucre','Tolima','Valle del Cauca','Vaupés','Vichada'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Página de pago: resumen del pedido, datos de contacto y botón de Mercado Pago. */
@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, RouterLink, LucideArrowLeft, LucideLock, LucideShieldCheck, LucideShoppingBag, WhatsappIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="relative isolate min-h-[100svh] overflow-hidden bg-ink pt-28 pb-20">
      <div class="pointer-events-none absolute -top-24 -left-24 -z-10 size-96 rounded-full bg-signal/25 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute right-0 bottom-0 -z-10 size-96 rounded-full bg-[#009ee3]/20 blur-3xl" aria-hidden="true"></div>

      <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <a routerLink="/" fragment="catalogo" class="inline-flex items-center gap-2 text-sm text-muted transition-all duration-300 hover:text-signal">
          <svg lucideArrowLeft class="size-4" aria-hidden="true"></svg>
          Seguir comprando
        </a>
        <h1 class="mt-4 font-display text-5xl uppercase sm:text-6xl">Finalizar compra</h1>

        @if (cart.priced().length === 0) {
          <div class="mt-10 flex flex-col items-center gap-4 rounded-xl border border-dashed border-white/25 p-12 text-center text-muted">
            <svg lucideShoppingBag class="size-12" aria-hidden="true"></svg>
            <p>Tu carrito está vacío.</p>
            <a routerLink="/" fragment="catalogo" class="rounded-xl border border-white/25 px-5 py-3 text-sm font-bold tracking-wider text-bone uppercase transition-all duration-300 hover:border-white/50 hover:bg-white/10">Ver colección</a>
          </div>
        } @else {
          <div class="mt-10 grid items-start gap-8 lg:grid-cols-[1.1fr_1fr]">
            <!-- Datos de contacto y pago -->
            <form class="space-y-5 rounded-xl border border-white/25 bg-white/10 p-5 shadow-xl shadow-black/30 backdrop-blur-xl sm:p-7" novalidate (submit)="$event.preventDefault(); submit()">
              <h2 class="font-display text-3xl tracking-wide uppercase">Tus datos</h2>

              <div>
                <label for="pg-nombre" class="mb-1.5 block text-xs font-bold tracking-widest text-muted uppercase">Nombre completo</label>
                <input id="pg-nombre" type="text" autocomplete="name" maxlength="80" class="w-full rounded-lg border bg-ink/60 px-4 py-3 text-bone placeholder:text-muted focus:border-signal focus:outline-none" [class]="errors().name ? 'border-red-400' : 'border-white/20'" [value]="name()" (input)="name.set($any($event.target).value)" placeholder="Tu nombre" />
                @if (errors().name) { <p class="mt-1 text-xs text-red-300">Escribe tu nombre.</p> }
              </div>
              <div>
                <label for="pg-correo" class="mb-1.5 block text-xs font-bold tracking-widest text-muted uppercase">Correo electrónico</label>
                <input id="pg-correo" type="email" autocomplete="email" maxlength="120" class="w-full rounded-lg border bg-ink/60 px-4 py-3 text-bone placeholder:text-muted focus:border-signal focus:outline-none" [class]="errors().email ? 'border-red-400' : 'border-white/20'" [value]="email()" (input)="email.set($any($event.target).value)" placeholder="tucorreo@ejemplo.com" />
                @if (errors().email) { <p class="mt-1 text-xs text-red-300">Escribe un correo válido.</p> }
              </div>
              <div>
                <label for="pg-telefono" class="mb-1.5 block text-xs font-bold tracking-widest text-muted uppercase">Teléfono / WhatsApp</label>
                <input id="pg-telefono" type="tel" autocomplete="tel" inputmode="tel" maxlength="20" class="w-full rounded-lg border bg-ink/60 px-4 py-3 text-bone placeholder:text-muted focus:border-signal focus:outline-none" [class]="errors().phone ? 'border-red-400' : 'border-white/20'" [value]="phone()" (input)="phone.set($any($event.target).value)" placeholder="300 000 0000" />
                @if (errors().phone) { <p class="mt-1 text-xs text-red-300">Escribe un teléfono válido.</p> }
              </div>

              <div>
                <label for="pg-cedula" class="mb-1.5 block text-xs font-bold tracking-widest text-muted uppercase">Número de cédula</label>
                <input id="pg-cedula" type="text" autocomplete="off" inputmode="numeric" maxlength="12" class="w-full rounded-lg border bg-ink/60 px-4 py-3 text-bone placeholder:text-muted focus:border-signal focus:outline-none" [class]="errors().cedula ? 'border-red-400' : 'border-white/20'" [value]="cedula()" (input)="cedula.set($any($event.target).value)" placeholder="Ej. 1020304050" />
                @if (errors().cedula) { <p class="mt-1 text-xs text-red-300">Escribe tu cédula (solo números).</p> }
              </div>
              <div class="grid gap-5 sm:grid-cols-2">
              <div>
                <label for="pg-depto" class="mb-1.5 block text-xs font-bold tracking-widest text-muted uppercase">Departamento</label>
                <select id="pg-depto" autocomplete="address-level1" class="w-full rounded-lg border bg-ink/60 px-4 py-3 text-bone focus:border-signal focus:outline-none" [class]="errors().department ? 'border-red-400' : 'border-white/20'" (change)="department.set($any($event.target).value)">
                  <option value="" [selected]="!department()">Selecciona…</option>
                  @for (d of departments; track d) { <option [value]="d" [selected]="d === department()">{{ d }}</option> }
                </select>
                @if (errors().department) { <p class="mt-1 text-xs text-red-300">Elige tu departamento.</p> }
              </div>
              <div>
                <label for="pg-ciudad" class="mb-1.5 block text-xs font-bold tracking-widest text-muted uppercase">Ciudad</label>
                <input id="pg-ciudad" type="text" autocomplete="address-level2" maxlength="60" class="w-full rounded-lg border bg-ink/60 px-4 py-3 text-bone placeholder:text-muted focus:border-signal focus:outline-none" [class]="errors().city ? 'border-red-400' : 'border-white/20'" [value]="city()" (input)="city.set($any($event.target).value)" placeholder="Tu ciudad" />
                @if (errors().city) { <p class="mt-1 text-xs text-red-300">Escribe tu ciudad.</p> }
              </div>
              </div>
              <div>
                <label for="pg-direccion" class="mb-1.5 block text-xs font-bold tracking-widest text-muted uppercase">Dirección de entrega</label>
                <input id="pg-direccion" type="text" autocomplete="street-address" maxlength="120" class="w-full rounded-lg border bg-ink/60 px-4 py-3 text-bone placeholder:text-muted focus:border-signal focus:outline-none" [class]="errors().address ? 'border-red-400' : 'border-white/20'" [value]="address()" (input)="address.set($any($event.target).value)" placeholder="Calle / carrera, número, barrio, apto." />
                @if (errors().address) { <p class="mt-1 text-xs text-red-300">Escribe tu dirección completa.</p> }
              </div>

              <button
                type="submit"
                class="inline-flex w-full items-center justify-center gap-3 rounded-xl border border-white/40 bg-[#009ee3] px-6 py-4 text-lg font-bold tracking-wide text-white shadow-lg shadow-black/30 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:bg-[#0b8ccc] hover:shadow-xl active:scale-95 disabled:pointer-events-none disabled:opacity-60"
                [disabled]="loading()"
              >
                <svg lucideLock class="size-5" aria-hidden="true"></svg>
                {{ loading() ? 'Abriendo Mercado Pago…' : 'Pagar con Mercado Pago' }}
              </button>
              <p class="flex items-start gap-2 text-xs text-muted">
                <svg lucideShieldCheck class="mt-0.5 size-4 shrink-0 text-wa" aria-hidden="true"></svg>
                Pagarás en la página segura de Mercado Pago. CerlinUrban no ve ni guarda los datos de tu tarjeta.
              </p>

              @if (problem(); as p) {
                <div class="space-y-3 rounded-lg border border-signal/50 bg-signal/10 p-4 text-sm" role="alert">
                  @switch (p) {
                    @case ('not-configured') {
                      <p><strong>El pago en línea aún no está activo.</strong> Falta conectar la cuenta de Mercado Pago de la tienda. Mientras tanto, puedes enviar tu pedido por WhatsApp y te ayudamos a pagarlo.</p>
                    }
                    @default {
                      <p><strong>No pudimos abrir Mercado Pago.</strong> Inténtalo de nuevo en unos minutos o envía tu pedido por WhatsApp.</p>
                    }
                  }
                  <a [href]="whatsappLink()" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 rounded-xl border border-wa/50 bg-wa/30 px-4 py-2.5 font-bold tracking-wider text-white uppercase transition-all duration-300 hover:border-wa hover:bg-wa/50">
                    <app-whatsapp-icon class="size-4" />
                    Enviar pedido por WhatsApp
                  </a>
                </div>
              }
            </form>

            <!-- Resumen del pedido -->
            <aside class="rounded-xl border border-white/25 bg-white/10 p-5 shadow-xl shadow-black/30 backdrop-blur-xl sm:p-7 lg:sticky lg:top-24" aria-label="Resumen del pedido">
              <div class="flex items-baseline justify-between">
                <h2 class="font-display text-3xl tracking-wide uppercase">Tu pedido</h2>
                <button type="button" class="text-xs text-muted underline underline-offset-4 transition-all duration-300 hover:text-signal" (click)="cart.open.set(true)">Editar carrito</button>
              </div>
              <ul class="mt-5 space-y-3">
                @for (l of cart.priced(); track l.product.id) {
                  <li class="flex gap-3">
                    <div class="size-16 shrink-0 overflow-hidden rounded-lg bg-bone">
                      @if (l.product.image; as src) {
                        <img [src]="src" [alt]="l.product.imageAlt ?? 'Gorra ' + l.product.name" width="64" height="64" class="size-full object-cover" />
                      }
                    </div>
                    <div class="min-w-0 flex-1">
                      <p class="truncate font-semibold">{{ l.product.name }}</p>
                      <p class="truncate text-xs text-muted">{{ l.collection.name }} · {{ l.product.colorNames.join(' · ') }}</p>
                      <p class="mt-1 text-xs text-muted">{{ l.qty }} × {{ l.unit | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</p>
                    </div>
                    <p class="font-semibold text-signal">{{ l.subtotal | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</p>
                  </li>
                }
              </ul>
              <div class="mt-6 flex items-baseline justify-between border-t border-white/20 pt-4">
                <span class="text-sm text-muted">Total ({{ cart.count() }} {{ cart.count() === 1 ? 'gorra' : 'gorras' }})</span>
                <span class="font-display text-4xl text-signal">{{ cart.total() | currency: 'COP' : 'symbol-narrow' : '1.0-0' }}</span>
              </div>
            </aside>
          </div>
        }
      </div>
    </section>
  `,
})
export class Checkout {
  protected readonly cart = inject(CartService);
  private readonly payment = inject(PaymentService);
  protected readonly wa = inject(WhatsappService);

  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly phone = signal('');
  protected readonly cedula = signal('');
  protected readonly department = signal('');
  protected readonly city = signal('');
  protected readonly address = signal('');
  protected readonly departments = DEPARTMENTS;
  protected readonly loading = signal(false);
  protected readonly problem = signal<PaymentError | null>(null);
  private readonly submitted = signal(false);

  protected readonly errors = computed(() => {
    if (!this.submitted()) return { name: false, email: false, phone: false, cedula: false, department: false, city: false, address: false };
    return {
      name: this.name().trim().length < 2,
      email: !EMAIL.test(this.email().trim()),
      phone: this.phone().replace(/\D/g, '').length < 7,
      cedula: !/^\d{5,12}$/.test(this.cedula().trim()),
      department: !this.department(),
      city: this.city().trim().length < 2,
      address: this.address().trim().length < 6,
    };
  });

  private payer(): Payer {
    return {
      name: this.name().trim(),
      email: this.email().trim(),
      phone: this.phone().trim(),
      cedula: this.cedula().trim(),
      department: this.department(),
      city: this.city().trim(),
      address: this.address().trim(),
    };
  }

  /** Pedido por WhatsApp con los datos de entrega que ya escribió la persona. */
  protected whatsappLink(): string {
    return this.cart.checkoutLink(this.submitted() ? this.payer() : undefined);
  }

  protected async submit(): Promise<void> {
    this.submitted.set(true);
    const e = this.errors();
    if (Object.values(e).some(Boolean)) return;
    this.problem.set(null);
    this.loading.set(true);
    try {
      await this.payment.pay(this.payer());
      // Si todo va bien, el navegador ya está yendo a Mercado Pago.
    } catch (err) {
      this.problem.set(err === 'not-configured' || err === 'empty-cart' ? (err as PaymentError) : 'failed');
      this.loading.set(false);
    }
  }
}
