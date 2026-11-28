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
      class="fixed right-4 bottom-4 z-50 inline-flex size-16 items-center justify-center rounded-xl border border-wa/50 bg-wa/30 text-white backdrop-blur-xl active:scale-95 shadow-lg shadow-black/40 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-wa hover:bg-wa/50 sm:right-6 sm:bottom-6"
    >
      <app-whatsapp-icon class="size-7" />
    </a>
  `,
})
export class WhatsappButton {
  protected readonly wa = inject(WhatsappService);
}
