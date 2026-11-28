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
          class="mt-10 inline-flex items-center gap-3 bg-wa px-8 py-5 text-lg font-bold tracking-wider text-ink uppercase transition duration-200 hover:-translate-y-1 hover:bg-wa-dark"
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
