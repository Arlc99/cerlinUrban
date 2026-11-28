import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { LucideArrowDown } from '@lucide/angular';
import { SITE_CONFIG } from '../../core/config/site.config';
import { WhatsappService } from '../../core/services/whatsapp.service';
import { CapIllustration } from '../../shared/components/cap-illustration/cap-illustration';
import { WhatsappIcon } from '../../shared/components/whatsapp-icon/whatsapp-icon';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-hero',
  imports: [CapIllustration, LucideArrowDown, WhatsappIcon, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="inicio" class="relative isolate overflow-hidden bg-ink pt-16">
      <!-- Palabra gigante de fondo -->
      <p
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 top-24 -z-10 text-center font-display text-[26vw] leading-none tracking-tight text-transparent select-none [-webkit-text-stroke:1px_rgb(255_255_255/0.09)] lg:top-16"
      >
        CERLINURBAN
      </p>

      <div
        class="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8"
      >
        <div appReveal>
          <p class="mb-5 text-sm font-bold tracking-[0.3em] text-signal uppercase">
            Estilo urbano
          </p>
          <h1 class="font-display text-6xl leading-[0.95] uppercase sm:text-7xl lg:text-8xl">
            Tu estilo.<br />
            Tu actitud.<br />
            <span class="text-signal">Tu gorra.</span>
          </h1>
          <p class="mt-6 max-w-md text-lg text-muted">
            Descubre los diseños que representan tu personalidad. Encuentra tu próximo estilo con
            CerlinUrban.
          </p>
          <div class="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="#catalogo"
              class="inline-flex items-center justify-center gap-2 rounded-xl border border-signal/50 bg-signal/30 text-white shadow-lg shadow-black/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 active:scale-95 px-8 py-5 font-bold tracking-wider uppercase backdrop-blur-xl transition-all duration-300 ease-in-out hover:border-signal hover:bg-signal/50"
            >
              Explorar colección
              <svg lucideArrowDown class="size-5" aria-hidden="true"></svg>
            </a>
            <a
              [href]="wa.link()"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-2 rounded-xl border border-wa/50 bg-wa/30 text-white shadow-lg shadow-black/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 active:scale-95 px-8 py-5 font-bold backdrop-blur-xl tracking-wider uppercase transition-all duration-300 ease-in-out hover:border-wa hover:bg-wa/50"
            >
              <app-whatsapp-icon class="size-5" />
              Contáctanos por WhatsApp
            </a>
          </div>
        </div>

        <div appReveal="150" class="relative">
          @if (heroVideo; as video) {
            <!-- Video 3D: el fondo negro del archivo desaparece con mix-blend-screen sobre el fondo oscuro -->
            <div class="relative mx-auto w-full max-w-md lg:max-w-lg">
              <video
                #heroVid
                class="aspect-square w-full object-cover mix-blend-screen [mask-composite:intersect] [-webkit-mask-composite:source-in] [mask-image:linear-gradient(to_right,transparent,#000_16%,#000_84%,transparent),linear-gradient(to_bottom,transparent,#000_12%,#000_88%,transparent)]"
                [src]="video"
                [attr.aria-label]="heroAlt"
                autoplay
                loop
                muted
                playsinline
                preload="auto"
              ></video>
            </div>
          } @else if (heroImage; as src) {
            <div class="group relative mx-auto max-w-md lg:max-w-lg">
              <img
                [src]="src"
                [alt]="heroAlt"
                width="612"
                height="862"
                fetchpriority="high"
                class="aspect-[4/5] w-full rounded-xl object-cover object-[50%_45%]"
              />
              <p
                class="absolute -bottom-3 left-4 bg-ink px-3 py-1.5 text-xs font-bold tracking-widest uppercase"
              >
                Colección New York
              </p>
            </div>
          } @else {
            <div class="relative mx-auto max-w-xl">
              <div class="absolute top-4 -right-3 -bottom-4 left-4 -z-10 bg-signal sm:-right-4"></div>
              <div class="bg-bone p-6 pb-10 sm:p-10">
                <app-cap-illustration
                  class="w-full -rotate-6 transition duration-500 hover:rotate-0 hover:scale-105"
                  body="#1b1b1e"
                  brim="#0c0c0d"
                  accent="#ff4d1f"
                  label="Gorra negra CerlinUrban"
                />
              </div>
              <p
                class="absolute -bottom-3 left-4 bg-ink px-3 py-1.5 text-xs font-bold tracking-widest uppercase"
              >
                Nueva temporada
              </p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Hero {
  protected readonly wa = inject(WhatsappService);
  protected readonly heroImage = SITE_CONFIG.heroImage;
  protected readonly heroAlt = SITE_CONFIG.heroImageAlt;
  protected readonly heroVideo = SITE_CONFIG.heroVideo;
  private readonly vid = viewChild<ElementRef<HTMLVideoElement>>('heroVid');

  constructor() {
    afterNextRender(() => {
      const video = this.vid()?.nativeElement;
      if (!video) return;
      // Angular no aplica el atributo "muted" de la plantilla como propiedad: sin esto algunos navegadores bloquean el autoplay.
      video.muted = true;
      video.play().catch(() => undefined);
    });
  }
}
