import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SITE_CONFIG } from '../../core/config/site.config';
import { InstagramIcon } from '../../shared/components/instagram-icon/instagram-icon';
import { WhatsappIcon } from '../../shared/components/whatsapp-icon/whatsapp-icon';
import { WhatsappService } from '../../core/services/whatsapp.service';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-contact',
  imports: [WhatsappIcon, InstagramIcon, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="contacto" class="bg-ink-2 py-20 text-bone sm:py-28">
      <div appReveal class="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2 class="font-display text-5xl leading-none uppercase sm:text-7xl lg:text-8xl">
          ¿Encontraste tu estilo?
        </h2>
        <p class="mx-auto mt-6 max-w-md text-lg font-medium">
          Escríbenos y consulta por los modelos disponibles.
        </p>
        <a
          [href]="wa.link()"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-10 inline-flex items-center gap-3 rounded-xl border border-wa/50 bg-wa/30 text-white shadow-lg shadow-black/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 active:scale-95 px-10 py-6 text-lg font-bold backdrop-blur-xl tracking-wider uppercase transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-wa hover:bg-wa/50"
        >
          <app-whatsapp-icon class="size-6" />
          Escribir por WhatsApp
        </a>

        @if (instagram; as ig) {
          <a
            [href]="ig.url"
            target="_blank"
            rel="noopener noreferrer"
            class="group mx-auto mt-14 flex max-w-xl items-center gap-5 rounded-xl border border-white/25 bg-white/10 p-5 text-left shadow-xl shadow-black/40 backdrop-blur-xl transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-white/50 hover:shadow-2xl hover:shadow-black/50 active:scale-95"
            [attr.aria-label]="'Síguenos en Instagram, ' + ig.handle"
          >
            <span class="inline-flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)] text-white shadow-lg shadow-black/40 transition-all duration-300 ease-in-out group-hover:scale-110 group-hover:rotate-6">
              <app-instagram-icon class="size-9" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block text-xs font-bold tracking-[0.3em] text-signal uppercase">Síguenos en Instagram</span>
              <span class="block truncate font-display text-3xl tracking-wide sm:text-4xl">{{ ig.handle }}</span>
              <span class="mt-1 block text-sm text-muted">Nuevos diseños, colecciones y lanzamientos.</span>
            </span>
            <span class="hidden shrink-0 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-bold tracking-wider uppercase transition-all duration-300 group-hover:border-white/60 group-hover:bg-white/20 sm:inline-block">Seguir</span>
          </a>
        }
      </div>
    </section>
  `,
})
export class Contact {
  protected readonly wa = inject(WhatsappService);
  protected readonly instagram = SITE_CONFIG.social.find((s) => s.icon === 'instagram' && s.url);
}
