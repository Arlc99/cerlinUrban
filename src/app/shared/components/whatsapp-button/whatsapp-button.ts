import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { WhatsappIcon } from '../whatsapp-icon/whatsapp-icon';
import { WhatsappService } from '../../../core/services/whatsapp.service';

/** Botón flotante de WhatsApp, visible durante toda la navegación. */
@Component({
  selector: 'app-whatsapp-button',
  imports: [WhatsappIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      [href]="wa.link()"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      class="fixed right-4 bottom-4 z-50 inline-flex size-14 items-center justify-center rounded-full bg-wa text-ink shadow-lg shadow-black/40 transition duration-200 hover:scale-110 hover:bg-wa-dark sm:right-6 sm:bottom-6"
    >
      <app-whatsapp-icon class="size-7" />
    </a>
  `,
})
export class WhatsappButton {
  protected readonly wa = inject(WhatsappService);
}
