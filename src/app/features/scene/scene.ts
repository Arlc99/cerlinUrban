import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LucideShoppingCart } from '@lucide/angular';
import { CartService } from '../../core/services/cart.service';

/** Fondo del estudio (1195 × 896): pared naranja y suelo brillante. */
const PLATE = 'images/ninja/fondo.webp';
const PW = 1195;
const PH = 896;

interface GroundShot {
  name: string;
  src: string;
  /** Posición y tamaño del recorte dentro del fondo (en píxeles del fondo). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Altura de la sombra, en % del alto del recorte. */
  shadow: number;
}

interface BustShot {
  name: string;
  src: string;
  aspect: number;
  /** Alto en % del alto de la sección. */
  height: number;
  /** Separación del borde inferior, en % del alto de la sección. */
  bottom: number;
}

/** Con los pies en el suelo: se colocan donde estarían en la foto del estudio. */
const GROUND: GroundShot[] = [
  { name: 'Lejos', src: 'images/ninja/ninja_lejos.webp', x: 500, y: 215, w: 210, h: 476, shadow: 3.5 },
  { name: 'Cuerpo completo', src: 'images/ninja/ninja_cuerpo.webp', x: 479, y: 207, w: 252, h: 601, shadow: 3 },
];
/** Primeros planos: llenan la pantalla. */
const BUSTS: BustShot[] = [
  { name: 'Perfil', src: 'images/ninja/ninja_perfil.webp', aspect: 700 / 630, height: 92, bottom: -8 },
  { name: 'Frente', src: 'images/ninja/ninja_frente.webp', aspect: 930 / 640, height: 84, bottom: -6 },
];

/** Moto detrás del personaje, en píxeles del fondo: ruedas apoyadas en y = 655 (el horizonte está en ~605). */
const MOTO = { src: 'images/ninja/moto.webp', x: 380, y: 391, w: 440, h: 264 };

/** Cuánto se acerca el fondo en cada plano (la cámara avanza). */
const STAGE_SCALE = [1, 1, 1.12, 1.26];

const ALT = 'Robot ninja con casco negro de neón naranja y dos katanas a la espalda, visto de lejos, de cuerpo completo, de perfil y de frente';

const HOLD_MS = 3400; // cada plano se queda quieto, con un lento acercamiento
const MOVE_MS = 1500; // y pasa al siguiente con un acercamiento y un fundido
const BOB_MS = 4600;

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Animación del robot ninja sobre el fondo de su estudio: una cámara se acerca desde lejos
 * hasta verlo de cuerpo completo, de perfil y de frente. Flota, se inclina en 3D con el puntero
 * y su reflejo queda en el suelo brillante.
 */
@Component({
  selector: 'app-scene',
  imports: [LucideShoppingCart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="escena"
      #root
      class="relative isolate h-[max(560px,min(100svh,800px))] overflow-hidden bg-[#2b1208] [container-type:size]"
      aria-label="Robot ninja"
    >
      <!-- Perspectiva para el efecto 3D -->
      <div #body class="absolute inset-0 will-change-transform" style="perspective: 1200px; transform-style: preserve-3d" role="img" [attr.aria-label]="alt">
        <!-- Escenario: el fondo y los planos con los pies en el suelo, con la proporción de la foto del estudio -->
        <div
          #stage
          class="absolute top-1/2 left-1/2 aspect-[1195/896] w-[max(100cqw,calc(100cqh*1195/896))] -translate-x-1/2 -translate-y-1/2 will-change-transform"
          style="transform-origin: 50% 72%"
        >
          <img [src]="plate" alt="" class="absolute inset-0 size-full select-none" draggable="false" width="1195" height="896" />

          <!-- Tigre pintado al fondo: se funde con el cielo (multiply) y se desvanece en los bordes -->
          <img
            src="images/ninja/tigre.webp"
            alt=""
            aria-hidden="true"
            draggable="false"
            class="absolute left-[14%] top-[6%] w-[72%] opacity-[.62] mix-blend-multiply select-none"
            style="mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 45%, transparent 100%); -webkit-mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 45%, transparent 100%)"
          />

          <!-- La moto, aparcada detrás del personaje (sus ruedas apoyan justo debajo del horizonte) -->
          <div
            class="absolute"
            [style.left.%]="(moto.x / pw) * 100"
            [style.top.%]="(moto.y / ph) * 100"
            [style.width.%]="(moto.w / pw) * 100"
            [style.height.%]="(moto.h / ph) * 100"
            aria-hidden="true"
          >
            <div class="absolute -bottom-[2%] left-1/2 h-[7%] w-[104%] -translate-x-1/2 rounded-[50%] bg-black/65 blur-md"></div>
            <img
              [src]="moto.src"
              alt=""
              draggable="false"
              class="relative size-full select-none brightness-[.88]"
              style="-webkit-box-reflect: below 0 linear-gradient(transparent 66%, rgba(255, 255, 255, 0.2))"
            />
          </div>

          @for (g of ground; track g.name) {
            <div
              data-shot
              class="absolute opacity-0 will-change-transform"
              style="transform-origin: 50% 100%"
              [style.left.%]="(g.x / pw) * 100"
              [style.top.%]="(g.y / ph) * 100"
              [style.width.%]="(g.w / pw) * 100"
              [style.height.%]="(g.h / ph) * 100"
            >
              <div class="absolute left-1/2 -translate-x-1/2 rounded-[50%] bg-black/70 blur-md" aria-hidden="true" [style.bottom.%]="-g.shadow * 0.3" [style.height.%]="g.shadow" style="width: 130%"></div>
              <img
                [src]="g.src"
                alt=""
                draggable="false"
                class="relative size-full select-none"
                style="-webkit-box-reflect: below 0 linear-gradient(transparent 62%, rgba(255, 255, 255, 0.22))"
              />
            </div>
          }
        </div>

        <!-- Primeros planos -->
        @for (s of busts; track s.name) {
          <div
            data-shot
            class="absolute left-1/2 opacity-0 will-change-transform"
            style="transform-origin: 50% 100%"
            [style.height]="'min(' + s.height + 'cqh, calc(94cqw / ' + s.aspect + '))'"
            [style.aspect-ratio]="s.aspect"
            [style.bottom.cqh]="s.bottom"
            [style.margin-left]="'calc(min(' + s.height + 'cqh, calc(94cqw / ' + s.aspect + ')) * ' + s.aspect + ' / -2)'"
          >
            <img [src]="s.src" alt="" draggable="false" class="relative size-full select-none drop-shadow-[0_10px_30px_rgba(0,0,0,.35)]" />
          </div>
        }
      </div>

      <!-- Brasas que suben -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        @for (e of embers; track e.id) {
          <span class="ember absolute rounded-full bg-signal" [style]="e.style"></span>
        }
      </div>
      <!-- Viñeta y paso a las secciones vecinas -->
      <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgba(0,0,0,.5)_100%)]" aria-hidden="true"></div>
      <div class="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-ink-2 to-transparent" aria-hidden="true"></div>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink-2 to-transparent" aria-hidden="true"></div>

      <!-- Botón de pago: abre el carrito, donde se envía el pedido por WhatsApp -->
      <div class="absolute inset-x-0 bottom-8 z-20 flex justify-center px-4 sm:bottom-12">
        <button
          type="button"
          class="inline-flex items-center gap-3 rounded-xl border border-signal/60 bg-signal/30 px-7 py-4 text-base font-bold tracking-wider text-white uppercase shadow-xl shadow-black/40 backdrop-blur-xl transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-signal hover:bg-signal/50 hover:shadow-2xl active:scale-95 sm:px-9 sm:py-5 sm:text-lg"
          (click)="goToCheckout()"
        >
          <svg lucideShoppingCart class="size-6 sm:size-7" aria-hidden="true"></svg>
          Pagar carrito
          @if (cart.count() > 0) {
            <span class="rounded-lg bg-white/20 px-2.5 py-1 text-sm font-semibold tracking-normal normal-case">
              {{ cart.count() }} · {{ total() }}
            </span>
          }
        </button>
      </div>
    </section>
  `,
  styles: [
    `
      .ember {
        opacity: 0;
        animation: ember-rise var(--d, 9s) linear var(--delay, 0s) infinite;
      }
      @keyframes ember-rise {
        0% {
          transform: translate3d(0, 0, 0) scale(1);
          opacity: 0;
        }
        15% {
          opacity: 0.9;
        }
        100% {
          transform: translate3d(var(--dx, 20px), -70vh, 0) scale(0.3);
          opacity: 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .ember {
          animation: none;
          opacity: 0;
        }
      }
    `,
  ],
})
export class Scene {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cart = inject(CartService);

  private readonly router = inject(Router);

  protected goToCheckout(): void {
    this.cart.open.set(false);
    void this.router.navigateByUrl('/pago');
  }

  protected total(): string {
    return '$' + this.cart.total().toLocaleString('es-CO');
  }

  protected readonly plate = PLATE;
  protected readonly pw = PW;
  protected readonly ph = PH;
  protected readonly ground = GROUND;
  protected readonly moto = MOTO;
  protected readonly busts = BUSTS;
  protected readonly alt = ALT;

  /** Brasas con posición y tiempos repartidos de forma fija (sin azar en cada carga). */
  protected readonly embers = Array.from({ length: 16 }, (_, i) => {
    const left = (i * 61) % 100;
    const size = 2 + ((i * 7) % 4);
    return {
      id: i,
      style: `left:${left}%;bottom:${-4 + ((i * 13) % 20)}%;width:${size}px;height:${size}px;--d:${8 + ((i * 5) % 7)}s;--delay:${-((i * 3) % 9)}s;--dx:${(i % 2 ? 1 : -1) * (14 + ((i * 11) % 40))}px;box-shadow:0 0 ${size * 3}px rgba(255,95,0,.8)`,
    };
  });

  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  private raf = 0;
  private inView = false;
  private t0 = 0;
  private tx = 0; // inclinación objetivo por puntero (−1…1)
  private ty = 0;
  private cx = 0; // inclinación actual (suavizada)
  private cy = 0;
  private pointerAt = -1e9;

  constructor() {
    afterNextRender(() => this.boot());
  }

  /** Los cuatro planos en orden: lejos, cuerpo completo, perfil, frente. */
  private shots(): HTMLElement[] {
    return Array.from(this.root().nativeElement.querySelectorAll<HTMLElement>('[data-shot]'));
  }

  private boot(): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Sin movimiento: se deja el plano de cuerpo completo, quieto.
      this.shots().forEach((el, i) => (el.style.opacity = i === 1 ? '1' : '0'));
      return;
    }
    const root = this.root().nativeElement;
    root.addEventListener('pointermove', (e) => {
      const r = root.getBoundingClientRect();
      this.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      this.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      this.pointerAt = performance.now();
    });
    root.addEventListener('pointerleave', () => (this.pointerAt = -1e9));

    const io = new IntersectionObserver(
      (en) => {
        const now = en.some((e) => e.isIntersecting);
        if (now && !this.inView) {
          this.inView = true;
          this.t0 = performance.now();
          this.loop();
        } else if (!now) {
          this.inView = false;
          cancelAnimationFrame(this.raf);
        }
      },
      { threshold: 0.1 },
    );
    io.observe(root);
    this.destroyRef.onDestroy(() => {
      io.disconnect();
      cancelAnimationFrame(this.raf);
    });
  }

  private loop = (): void => {
    if (!this.inView) return;
    const now = performance.now();
    const t = now - this.t0;
    const els = this.shots();
    const n = els.length;

    // ---- Planos: cada uno se queda quieto un rato y pasa al siguiente con acercamiento y fundido ----
    const slot = HOLD_MS + MOVE_MS;
    const u = t % (slot * n);
    const k = Math.floor(u / slot);
    const l = u - k * slot;
    const kn = (k + 1) % n;
    const cur = els[k];
    const nxt = els[kn];
    for (const el of els) if (el !== cur && el !== nxt) el.style.opacity = '0';
    let stageScale: number;
    if (l < HOLD_MS) {
      const p = l / HOLD_MS;
      cur.style.opacity = '1';
      cur.style.transform = `scale(${1 + 0.05 * p})`;
      cur.style.filter = '';
      stageScale = STAGE_SCALE[k] + 0.04 * p;
    } else {
      const e = smooth((l - HOLD_MS) / MOVE_MS);
      cur.style.opacity = String(1 - e);
      cur.style.transform = `scale(${1.05 + 0.2 * e})`; // sigue acercándose mientras se va
      cur.style.filter = `blur(${e * 7}px)`;
      nxt.style.opacity = String(e);
      nxt.style.transform = `scale(${0.84 + 0.16 * e})`; // el siguiente llega desde algo más lejos
      nxt.style.filter = `blur(${(1 - e) * 5}px)`;
      stageScale = lerp(STAGE_SCALE[k] + 0.04, STAGE_SCALE[kn], e);
    }
    this.stage().nativeElement.style.transform = `scale(${stageScale})`;

    // ---- Flotación e inclinación 3D de toda la escena ----
    const bob = Math.sin((t / BOB_MS) * Math.PI * 2);
    const sway = Math.sin((t / (BOB_MS * 1.7)) * Math.PI * 2);
    const usingPointer = now - this.pointerAt < 2500;
    const aimX = usingPointer ? this.tx : sway * 0.55;
    const aimY = usingPointer ? this.ty : Math.sin((t / (BOB_MS * 2.3)) * Math.PI * 2) * 0.4;
    this.cx += (aimX - this.cx) * 0.06;
    this.cy += (aimY - this.cy) * 0.06;
    const h = this.root().nativeElement.clientHeight;
    this.body().nativeElement.style.transform =
      `translateY(${bob * -0.01 * h}px) rotateY(${this.cx * 7}deg) rotateX(${this.cy * -4}deg) rotateZ(${sway * 0.5}deg)`;

    this.raf = requestAnimationFrame(this.loop);
  };
}
