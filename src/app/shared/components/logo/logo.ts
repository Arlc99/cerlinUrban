import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Logo de CerlinUrban (archivo negro sobre blanco). Sobre fondos oscuros se invierte
 * y se mezcla con `screen` para que el blanco del archivo desaparezca.
 * - `mark`: solo el emblema (montaña dentro de la C).
 * - `full`: emblema + nombre + "Estilo urbano".
 */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'mark') {
      <span class="relative block aspect-[37/28] overflow-hidden" aria-hidden="true">
        <img
          src="images/brand/logo.png"
          alt=""
          class="absolute w-[265%] max-w-none invert mix-blend-screen"
          style="left: -81%; top: -42.8%"
        />
      </span>
    } @else {
      <span class="relative block aspect-[49/30] overflow-hidden">
        <img
          src="images/brand/logo.png"
          alt="CerlinUrban, estilo urbano"
          class="absolute w-[108%] max-w-none invert mix-blend-screen"
          style="left: -4%; top: -9%"
        />
      </span>
    }
  `,
  host: { class: 'block' },
})
export class Logo {
  readonly variant = input<'mark' | 'full'>('full');
}
