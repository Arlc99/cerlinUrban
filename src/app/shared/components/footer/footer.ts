import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WhatsappIcon } from '../whatsapp-icon/whatsapp-icon';
import { SITE_CONFIG } from '../../../core/config/site.config';
import { WhatsappService } from '../../../core/services/whatsapp.service';
import { InstagramIcon } from '../instagram-icon/instagram-icon';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, WhatsappIcon, InstagramIcon, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-white/10 bg-ink">
      <div
        class="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8"
      >
        <div>
          <app-logo class="w-56" />
          <p class="mt-4 max-w-sm text-sm text-muted">
            Gorras para quienes expresan su estilo y su personalidad. Consulta por los modelos
            disponibles directamente por WhatsApp.
          </p>
        </div>

        <nav aria-label="Pie de página">
          <p class="mb-4 text-xs font-bold tracking-widest text-muted uppercase">Navegación</p>
          <ul class="space-y-2 text-sm">
            @for (link of links; track link.fragment) {
              <li>
                <a routerLink="/" [fragment]="link.fragment" class="inline-block underline-offset-4 transition-all duration-300 ease-in-out hover:translate-x-1 hover:text-signal hover:underline">{{ link.label }}</a>
              </li>
            }
          </ul>
        </nav>

        <div>
          <p class="mb-4 text-xs font-bold tracking-widest text-muted uppercase">Contacto</p>
          <a
            [href]="wa.link()"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 text-sm transition-all duration-300 ease-in-out hover:text-wa"
          >
            <app-whatsapp-icon class="size-4" />
            Escríbenos por WhatsApp
          </a>

          @if (instagram; as ig) {
            <a
              [href]="ig.url"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-3 inline-flex items-center gap-2 text-sm transition-all duration-300 ease-in-out hover:text-signal"
            >
              <app-instagram-icon class="size-4" />
              Síguenos en Instagram <span class="font-semibold">{{ ig.handle }}</span>
            </a>
          }

          @if (social.length) {
            <ul class="mt-6 flex gap-3">
              @for (s of social; track s.label) {
                <li>
                  <a
                    [href]="s.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    [attr.aria-label]="s.label"
                    class="inline-flex size-10 items-center justify-center border border-white/20 transition-all duration-300 ease-in-out hover:scale-110 hover:border-signal hover:bg-signal hover:text-ink"
                  >
                    <svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true">
                      @switch (s.icon) {
                        @case ('instagram') {
                          <path
                            d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm5.2-3.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"
                          />
                        }
                        @case ('tiktok') {
                          <path
                            d="M16.5 2h-3v13.2a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .8.1V9.5a5.7 5.7 0 1 0 4.9 5.7V8.6a7.200 7.200 0 0 0 4 1.2V6.800a4.200 4.200 0 0 1-4-4.800Z"
                          />
                        }
                        @case ('facebook') {
                          <path
                            d="M13.5 22v-8.500h2.900l.5-3.400h-3.400V8c0-1 .3-1.700 1.700-1.700H17V3.300C16.700 3.300 15.700 3.200 14.600 3.200c-2.500 0-4.100 1.500-4.100 4.200v2.700H7.600v3.400h2.900V22h3Z"
                          />
                        }
                      }
                    </svg>
                  </a>
                </li>
              }
            </ul>
          }
        </div>
      </div>

      <div class="border-t border-white/10 px-4 py-5 text-center text-xs text-muted">
        <p>© {{ year }} CerlinUrban. Todos los derechos reservados.</p>
        <p class="mt-2 text-[11px]">
          Crea tu marca empresarial, descubre más en
          <a
            href="https://jualu.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            class="font-semibold text-bone underline-offset-2 transition-all duration-300 ease-in-out hover:text-signal hover:underline"
            >&#64;jualu</a
          >
        </p>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly wa = inject(WhatsappService);
  protected readonly instagram = SITE_CONFIG.social.find((s) => s.icon === 'instagram' && s.url);
  protected readonly social = SITE_CONFIG.social.filter((s) => !!s.url);
  protected readonly year = new Date().getFullYear();
  protected readonly links = [
    { label: 'Inicio', fragment: 'inicio' },
    { label: 'Catálogo', fragment: 'catalogo' },
    { label: 'Contacto', fragment: 'contacto' },
  ];
}
