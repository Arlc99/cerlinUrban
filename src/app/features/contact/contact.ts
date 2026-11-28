import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { WhatsappIcon } from '../../shared/components/whatsapp-icon/whatsapp-icon';
import { WhatsappService } from '../../core/services/whatsapp.service';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-contact',
  imports: [WhatsappIcon, Reveal],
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
      </div>
    </section>
  `,
})
export class Contact {
  protected readonly wa = inject(WhatsappService);
}
