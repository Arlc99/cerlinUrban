import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { LucideMenu, LucideShoppingBag, LucideX } from '@lucide/angular';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { SITE_CONFIG } from '../../../core/config/site.config';
import { InstagramIcon } from '../instagram-icon/instagram-icon';
import { WhatsappIcon } from '../whatsapp-icon/whatsapp-icon';
import { WhatsappService } from '../../../core/services/whatsapp.service';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, LucideMenu, LucideShoppingBag, LucideX, WhatsappIcon, InstagramIcon, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:scroll)': 'onScroll()',
    '(document:keydown.escape)': 'open.set(false)',
  },
  template: `
    <header
      class="fixed inset-x-0 top-0 z-40 transition-all duration-300 ease-in-out"
      [class]="solid() || open() ? 'bg-ink/95 shadow-lg shadow-black/30 backdrop-blur' : 'bg-transparent'"
    >
      <nav
        class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Principal"
      >
        <a
          routerLink="/" fragment="inicio"
          class="flex items-center gap-2.5 font-display text-2xl tracking-wider transition-all duration-300 ease-in-out hover:opacity-70"
          aria-label="CerlinUrban, ir al inicio"
          (click)="open.set(false)"
        >
          <app-logo variant="mark" class="w-12" />
          <span>CERLIN<span class="text-muted">URBAN</span></span>
        </a>

        <ul class="hidden items-center gap-6 xl:gap-8 lg:flex">
          @for (link of links; track link.fragment) {
            <li>
              <a
                routerLink="/" [fragment]="link.fragment"
                class="inline-block text-sm font-semibold tracking-wider whitespace-nowrap uppercase underline-offset-8 transition-all duration-300 ease-in-out hover:scale-105 hover:text-signal hover:underline"
                >{{ link.label }}</a
              >
            </li>
          }
        </ul>

        <div class="flex items-center gap-2">
          @if (instagram; as ig) {
            <a
              [href]="ig.url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl border border-white/40 bg-[linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)] px-3 text-sm font-bold text-white shadow-lg shadow-black/30 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-xl hover:brightness-110 active:scale-95 xl:px-4"
              [attr.aria-label]="'Instagram ' + ig.handle"
            >
              <app-instagram-icon class="size-6" />
              <span class="hidden xl:inline">{{ ig.handle }}</span>
            </a>
          }

          <a
            [href]="wa.link()"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden items-center gap-2 whitespace-nowrap rounded-xl border border-wa/50 bg-wa/30 text-white shadow-lg shadow-black/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 active:scale-95 px-5 py-3 text-sm font-bold backdrop-blur-xl tracking-wider uppercase transition-all duration-300 ease-in-out hover:border-wa hover:bg-wa/50 lg:inline-flex"
          >
            <app-whatsapp-icon class="size-4" />
            Consultar por WhatsApp
          </a>

          <button
            type="button"
            class="relative inline-flex size-11 items-center justify-center rounded-xl border border-white/20 bg-white/5 backdrop-blur-xl transition-all duration-300 ease-in-out hover:border-white/50 hover:bg-white/15 active:scale-95"
            [attr.aria-label]="'Abrir carrito, ' + cart.count() + ' productos'"
            (click)="cart.open.set(true); open.set(false)"
          >
            <svg lucideShoppingBag class="size-5" aria-hidden="true"></svg>
            @if (cart.count() > 0) {
              <span class="absolute -top-1.5 -right-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-signal px-1 text-xs font-bold text-ink">{{ cart.count() }}</span>
            }
          </button>

          <button
            type="button"
            class="inline-flex size-11 items-center justify-center lg:hidden"
            [attr.aria-expanded]="open()"
            aria-controls="menu-movil"
            [attr.aria-label]="open() ? 'Cerrar menú' : 'Abrir menú'"
            (click)="open.set(!open())"
          >
            @if (open()) {
              <svg lucideX class="size-7" aria-hidden="true"></svg>
            } @else {
              <svg lucideMenu class="size-7" aria-hidden="true"></svg>
            }
          </button>
        </div>
      </nav>

      @if (open()) {
        <div id="menu-movil" class="border-t border-white/10 bg-ink px-4 pt-2 pb-6 lg:hidden">
          <ul class="flex flex-col">
            @for (link of links; track link.fragment) {
              <li>
                <a
                  routerLink="/" [fragment]="link.fragment"
                  class="block border-b border-white/10 py-4 font-display text-3xl tracking-wide uppercase transition-all duration-300 ease-in-out hover:pl-2 hover:text-signal"
                  (click)="open.set(false)"
                  >{{ link.label }}</a
                >
              </li>
            }
          </ul>
          <a
            [href]="wa.link()"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-6 flex items-center justify-center gap-2 rounded-xl border border-wa/50 bg-wa/30 text-white shadow-lg shadow-black/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 active:scale-95 px-5 py-4 font-bold backdrop-blur-xl tracking-wider uppercase"
          >
            <app-whatsapp-icon class="size-5" />
            Consultar por WhatsApp
          </a>
          @if (instagram; as ig) {
            <a
              [href]="ig.url"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-3 flex items-center justify-center gap-3 rounded-xl border border-white/40 bg-[linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)] px-5 py-4 font-bold tracking-wider text-white uppercase shadow-lg shadow-black/30 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:brightness-110 active:scale-95"
            >
              <app-instagram-icon class="size-6" />
              Instagram {{ ig.handle }}
            </a>
          }
        </div>
      }
    </header>
  `,
})
export class Navbar {
  protected readonly wa = inject(WhatsappService);
  protected readonly cart = inject(CartService);
  protected readonly instagram = SITE_CONFIG.social.find((s) => s.icon === 'instagram' && s.url);
  protected readonly open = signal(false);
  protected readonly solid = signal(false);

  protected readonly links = [
    { label: 'Inicio', fragment: 'inicio' },
    { label: 'Catálogo', fragment: 'catalogo' },
    { label: 'Contacto', fragment: 'contacto' },
  ];

  protected onScroll(): void {
    this.solid.set(window.scrollY > 24);
  }
}
