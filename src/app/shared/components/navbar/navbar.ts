import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { LucideMenu, LucideX } from '@lucide/angular';
import { WhatsappIcon } from '../whatsapp-icon/whatsapp-icon';
import { WhatsappService } from '../../../core/services/whatsapp.service';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-navbar',
  imports: [LucideMenu, LucideX, WhatsappIcon, Logo],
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
          href="#inicio"
          class="flex items-center gap-2.5 font-display text-2xl tracking-wider transition-all duration-300 ease-in-out hover:opacity-70"
          aria-label="CerlinUrban, ir al inicio"
          (click)="open.set(false)"
        >
          <app-logo variant="mark" class="w-12" />
          <span>CERLIN<span class="text-muted">URBAN</span></span>
        </a>

        <ul class="hidden items-center gap-8 md:flex">
          @for (link of links; track link.href) {
            <li>
              <a
                [href]="link.href"
                class="inline-block text-sm font-semibold tracking-wider uppercase underline-offset-8 transition-all duration-300 ease-in-out hover:scale-105 hover:text-signal hover:underline"
                >{{ link.label }}</a
              >
            </li>
          }
        </ul>

        <div class="flex items-center gap-2">
          <a
            [href]="wa.link()"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden items-center gap-2 rounded-xl border border-wa/50 bg-wa/30 text-white shadow-lg shadow-black/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 active:scale-95 px-5 py-3 text-sm font-bold backdrop-blur-xl tracking-wider uppercase transition-all duration-300 ease-in-out hover:border-wa hover:bg-wa/50 md:inline-flex"
          >
            <app-whatsapp-icon class="size-4" />
            Consultar por WhatsApp
          </a>

          <button
            type="button"
            class="inline-flex size-11 items-center justify-center md:hidden"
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
        <div id="menu-movil" class="border-t border-white/10 bg-ink px-4 pt-2 pb-6 md:hidden">
          <ul class="flex flex-col">
            @for (link of links; track link.href) {
              <li>
                <a
                  [href]="link.href"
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
        </div>
      }
    </header>
  `,
})
export class Navbar {
  protected readonly wa = inject(WhatsappService);
  protected readonly open = signal(false);
  protected readonly solid = signal(false);

  protected readonly links = [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Catálogo', href: '#catalogo' },
    { label: 'Sobre nosotros', href: '#nosotros' },
    { label: 'Contacto', href: '#contacto' },
  ];

  protected onScroll(): void {
    this.solid.set(window.scrollY > 24);
  }
}
