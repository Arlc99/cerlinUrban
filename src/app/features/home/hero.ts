import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideChevronLeft, LucideChevronRight, LucideMinus, LucidePlus, LucideShoppingBag } from '@lucide/angular';
import { SITE_CONFIG } from '../../core/config/site.config';
import { CartService } from '../../core/services/cart.service';
import { ProductsService } from '../../core/services/products.service';
import { WhatsappService } from '../../core/services/whatsapp.service';
import { Collection, Product } from '../../models/product.model';
import { InstagramIcon } from '../../shared/components/instagram-icon/instagram-icon';
import { WhatsappIcon } from '../../shared/components/whatsapp-icon/whatsapp-icon';

/* ---------- Motor de tweens (un solo requestAnimationFrame) ---------- */
type Ease = (t: number) => number;
const E = {
  out3: ((t) => 1 - (1 - t) ** 3) as Ease,
  out4: ((t) => 1 - (1 - t) ** 4) as Ease,
  in2: ((t) => t * t) as Ease,
  io3: ((t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)) as Ease,
  land: ((t) => 0.55 * Math.sin((t * Math.PI) / 2) + 0.45 * (1 - (1 - t) ** 3)) as Ease,
  in3s: ((t) => 1.6 * t ** 3 - 0.6 * t ** 4) as Ease,
};
/** Factor de lentitud de todos los movimientos de la portada (1 = velocidad original del diseño). */
const SLOW = 1.8;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms * SLOW));

/** Tonos de fondo de las variantes (oscuros, derivados de la paleta, para que el video con fondo negro se funda). */
const BACKGROUNDS = ['#1a1b1f', '#2b180d', '#1f2630'];

/** Geometría por diseño, en unidades "u" (marco 1440×900 en escritorio, 390×844 en vertical). */
const POS = {
  d: {
    estilo: 'left:calc(60*var(--u));top:calc(175*var(--u));font-size:calc(215*var(--u))',
    urbano: 'left:calc(744*var(--u));top:calc(440*var(--u));font-size:calc(235*var(--u))',
    cap: 'left:calc(530*var(--u));top:calc(90*var(--u));width:calc(660*var(--u));height:calc(660*var(--u))',
    variant: 'left:calc(1050*var(--u));top:calc(122*var(--u))',
    name: 'font-size:calc(38*var(--u));margin-top:calc(8*var(--u))',
    pill: 'font-size:max(11px,calc(14*var(--u)));padding:calc(7*var(--u)) calc(18*var(--u))',
    spec: 'font-size:max(11px,calc(19*var(--u)));margin-top:calc(4*var(--u))',
    desc: 'left:calc(53*var(--u));top:calc(597*var(--u));width:calc(335*var(--u));font-size:max(11px,calc(19*var(--u)))',
    arrows: 'left:calc(670*var(--u));top:calc(728*var(--u));gap:calc(14*var(--u))',
    arrow: 'width:max(32px,calc(40*var(--u)));height:max(32px,calc(40*var(--u)))',
    bar: 'left:0;right:0;bottom:calc(40*var(--u));height:calc(56*var(--u));padding:0 max(96px,calc(120*var(--u))) 0 calc(50*var(--u))',
    pillBtn: 'height:max(34px,calc(50*var(--u)));padding:0 calc(27*var(--u));font-size:max(12px,calc(17*var(--u)))',
    price: 'font-size:max(20px,calc(46*var(--u)))',
    step: 'margin-left:auto;margin-right:calc(40*var(--u));gap:calc(20*var(--u))',
    stepBtn: 'width:max(30px,calc(50*var(--u)));height:max(30px,calc(50*var(--u)))',
    qty: 'font-size:max(18px,calc(34*var(--u)))',
    buy: 'height:max(36px,calc(55*var(--u)));padding:0 calc(31*var(--u));font-size:max(13px,calc(18*var(--u)))',
    left: 'gap:calc(18*var(--u))',
  },
  p: {
    estilo: 'left:calc(18*var(--u));top:max(calc(224*var(--u)),170px);font-size:calc(125*var(--u))',
    urbano: 'right:calc(18*var(--u));top:calc(478*var(--u));font-size:calc(130*var(--u))',
    cap: 'left:calc(75*var(--u));top:calc(270*var(--u));width:calc(315*var(--u));height:calc(315*var(--u))',
    variant: 'left:calc(20*var(--u));top:max(calc(112*var(--u)),94px)',
    name: 'font-size:calc(30*var(--u));margin-top:calc(6*var(--u))',
    pill: 'font-size:max(11px,calc(12*var(--u)));padding:calc(5*var(--u)) calc(14*var(--u))',
    spec: 'font-size:max(11px,calc(14*var(--u)));margin-top:calc(3*var(--u))',
    desc: 'left:calc(20*var(--u));top:calc(662*var(--u));width:calc(350*var(--u));font-size:max(11px,calc(14.5*var(--u)))',
    arrows: 'left:calc(198*var(--u));top:calc(610*var(--u));gap:calc(12*var(--u))',
    arrow: 'width:max(30px,calc(36*var(--u)));height:max(30px,calc(36*var(--u)))',
    bar: 'left:calc(50% - 195*var(--u));width:calc(390*var(--u));top:calc(744*var(--u));padding:0 calc(84*var(--u)) 0 calc(20*var(--u));row-gap:calc(12*var(--u))',
    pillBtn: 'height:max(30px,calc(44*var(--u)));padding:0 calc(20*var(--u));font-size:max(12px,calc(15*var(--u)))',
    price: 'font-size:calc(32*var(--u))',
    step: 'margin-left:auto;gap:calc(12*var(--u))',
    stepBtn: 'width:max(28px,calc(40*var(--u)));height:max(28px,calc(40*var(--u)))',
    qty: 'font-size:calc(26*var(--u))',
    buy: 'height:max(30px,calc(44*var(--u)));padding:0 calc(20*var(--u));font-size:max(12px,calc(15*var(--u)));margin-left:auto',
    left: 'gap:calc(10*var(--u))',
  },
} as const;

type GeoKey = keyof (typeof POS)['d'];

@Component({
  selector: 'app-hero',
  imports: [InstagramIcon, LucideChevronLeft, LucideChevronRight, LucideMinus, LucidePlus, LucideShoppingBag, WhatsappIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKey($event)' },
  template: `
    <!-- Filtro de desenfoque vertical para la caída -->
    <svg width="0" height="0" class="absolute" aria-hidden="true" focusable="false">
      <filter id="hero-vb" x="-20%" y="-40%" width="140%" height="180%">
        <feGaussianBlur id="hero-vb-blur" stdDeviation="0 0" />
      </filter>
    </svg>

    <section
      id="inicio"
      #sec
      class="group/hero relative h-svh min-h-[560px] touch-pan-y overflow-hidden text-white select-none transition-[background-color] duration-[1600ms] ease-[cubic-bezier(.25,.1,.25,1)]"
      [class.cursor-grabbing]="dragging()"
      style="background-color: var(--bg, #1a1b1f)"
      [attr.data-l]="layout()"
    >
      <h1 class="sr-only">Estilo urbano. Tu estilo, tu actitud, tu gorra.</h1>
      <p class="sr-only" aria-live="polite">{{ current().name }}. {{ current().spec }}</p>

      <!-- Palabras gigantes: ESTILO detrás de la gorra, URBANO delante -->
      <p
        #estilo
        aria-hidden="true"
        class="pointer-events-none absolute z-[1] bg-[linear-gradient(to_bottom,rgba(255,255,255,.97),rgba(255,255,255,.86)_55%,rgba(255,236,244,.72))] bg-clip-text font-display leading-[.74] tracking-[-.01em] whitespace-nowrap text-transparent uppercase"
        [style]="geo('estilo')"
        style="opacity: 0"
      >
        Estilo
      </p>
      <p
        #urbano
        aria-hidden="true"
        class="pointer-events-none absolute z-[6] bg-[linear-gradient(to_bottom,rgba(255,255,255,.97),rgba(255,255,255,.86)_55%,rgba(255,236,244,.72))] bg-clip-text font-display leading-[.74] tracking-[.004em] whitespace-nowrap text-transparent uppercase"
        [style]="geo('urbano')"
        style="opacity: 0"
      >
        Urbano
      </p>

      <!-- La gorra 3D (el video tiene fondo negro: se funde con mix-blend-screen) -->
      <div
        #cap
        class="pointer-events-none absolute z-[4] mix-blend-screen [mask-composite:intersect] [-webkit-mask-composite:source-in] [mask-image:linear-gradient(to_right,transparent,#000_16%,#000_84%,transparent),linear-gradient(to_bottom,transparent,#000_12%,#000_88%,transparent)]"
        [style]="geo('cap')"
        style="visibility: hidden"
      >
        <video
          #video
          class="size-full object-cover"
          [src]="videoSrc"
          [attr.aria-label]="heroAlt"
          autoplay
          loop
          muted
          playsinline
          preload="auto"
        ></video>
      </div>

      <!-- Bloque de variante -->
      <div #variant class="absolute z-[8]" [style]="geo('variant')" style="opacity: 0">
        <span class="inline-block rounded-full bg-white/[.17] font-normal" [style]="geo('pill')">Colección New York</span>
        <div #nameBlock>
          <p class="font-normal tracking-[-.02em] whitespace-nowrap" [style]="geo('name')">{{ current().name }}</p>
          <p class="font-light whitespace-nowrap opacity-[.86]" [style]="geo('spec')">{{ current().spec }}</p>
        </div>
      </div>

      <!-- Descripción -->
      <p #desc class="absolute z-[8] leading-[1.22] font-light" [style]="geo('desc')" style="opacity: 0">
        Descubre los diseños que representan tu personalidad. Encuentra tu próximo estilo con CerlinUrban.
      </p>

      <!-- Flechas -->
      <div #arrows class="absolute z-[8] flex" [style]="geo('arrows')" style="opacity: 0">
        <button type="button" class="spring inline-flex items-center justify-center rounded-full bg-white/[.16] hover:scale-110 hover:bg-white/[.26] active:scale-[.94]" [style]="geo('arrow')" aria-label="Gorra anterior" (click)="go(-1)">
          <svg lucideChevronLeft class="size-[46%]" aria-hidden="true"></svg>
        </button>
        <button type="button" class="spring inline-flex items-center justify-center rounded-full bg-white/[.16] hover:scale-110 hover:bg-white/[.26] active:scale-[.94]" [style]="geo('arrow')" aria-label="Gorra siguiente" (click)="go(1)">
          <svg lucideChevronRight class="size-[46%]" aria-hidden="true"></svg>
        </button>
      </div>

      <!-- Barra de compra -->
      <div #bar class="absolute z-20 flex flex-wrap items-center" [style]="geo('bar')" style="opacity: 0">
        <div class="order-3 flex items-center group-data-[l=d]/hero:order-none" [style]="geo('left')">
          <a href="#catalogo" class="spring inline-flex items-center rounded-full bg-white/[.16] font-normal whitespace-nowrap hover:scale-105 hover:bg-white/[.24]" [style]="geo('pillBtn')"><span class="group-data-[l=p]/hero:hidden">Explorar colección</span><span class="hidden group-data-[l=p]/hero:inline">Colección</span></a>
          <a [href]="wa.link()" target="_blank" rel="noopener noreferrer" class="spring inline-flex items-center gap-2 rounded-full bg-white/[.16] font-normal whitespace-nowrap hover:scale-105 hover:bg-white/[.24] group-data-[l=p]/hero:hidden" [style]="geo('pillBtn')" aria-label="Escribir por WhatsApp">
            <app-whatsapp-icon class="size-[1.15em]" />
            <span class="hidden sm:inline">WhatsApp</span>
          </a>
          @if (instagram; as ig) {
            <a [href]="ig.url" target="_blank" rel="noopener noreferrer" class="spring inline-flex shrink-0 items-center justify-center rounded-full bg-[linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)] hover:scale-110 group-data-[l=p]/hero:hidden" [style]="geo('stepBtn')" [attr.aria-label]="'Instagram ' + ig.handle">
              <app-instagram-icon class="size-[52%]" />
            </a>
          }
        </div>

        <p class="order-1 leading-none font-medium tracking-[-.02em] group-data-[l=d]/hero:absolute group-data-[l=d]/hero:left-1/2 group-data-[l=d]/hero:-translate-x-1/2" [style]="geo('price')">{{ price() }}</p>

        <div class="order-2 flex items-center group-data-[l=d]/hero:order-none" [style]="geo('step')">
          <button type="button" class="spring inline-flex items-center justify-center rounded-full bg-white/[.16] hover:scale-110 hover:bg-white/[.26]" [style]="geo('stepBtn')" aria-label="Quitar una unidad" (click)="setQty(qty() - 1)">
            <svg lucideMinus class="size-[44%]" aria-hidden="true"></svg>
          </button>
          <span class="min-w-[1ch] text-center font-normal" [style]="geo('qty')" aria-live="polite">{{ qty() }}</span>
          <button type="button" class="spring inline-flex items-center justify-center rounded-full bg-white/[.16] hover:scale-110 hover:bg-white/[.26]" [style]="geo('stepBtn')" aria-label="Agregar una unidad" (click)="setQty(qty() + 1)">
            <svg lucidePlus class="size-[44%]" aria-hidden="true"></svg>
          </button>
        </div>

        <button
          #buy
          type="button"
          class="spring order-4 inline-flex items-center gap-2 rounded-full border border-signal/60 bg-signal/40 font-medium whitespace-nowrap backdrop-blur-xl hover:scale-105 hover:bg-signal/60 disabled:pointer-events-none disabled:opacity-60 group-data-[l=d]/hero:order-none"
          [style]="geo('buy')"
          (click)="buyNow()"
        >
          <svg lucideShoppingBag class="size-[1.1em]" aria-hidden="true"></svg>
          <span class="group-data-[l=p]/hero:hidden">Agregar al carrito</span><span class="hidden group-data-[l=p]/hero:inline">Al carrito</span>
        </button>
      </div>

      <!-- Viñeta -->
      <div class="pointer-events-none absolute inset-0 z-10" style="background: radial-gradient(120% 90% at 50% 45%, rgba(255,255,255,.07), transparent 55%, rgba(0,0,0,.28) 100%)"></div>
    </section>
  `,
  styles: [
    `
      .spring {
        transition:
          transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1),
          background-color 0.25s;
      }
      @media (prefers-reduced-motion: reduce) {
        .spring {
          transition: none;
        }
      }
    `,
  ],
})
export class Hero {
  private readonly destroyRef = inject(DestroyRef);
  private readonly cart = inject(CartService);
  protected readonly wa = inject(WhatsappService);
  private readonly service = inject(ProductsService);

  protected readonly videoSrc = SITE_CONFIG.heroVideo ?? '';
  protected readonly heroAlt = SITE_CONFIG.heroImageAlt;
  protected readonly instagram = SITE_CONFIG.social.find((s) => s.icon === 'instagram' && s.url);

  private readonly products = toSignal(this.service.getProducts(), { initialValue: [] as Product[] });
  private readonly collections = toSignal(this.service.getCollections(), { initialValue: [] as Collection[] });

  protected readonly layout = signal<'d' | 'p'>('d');
  protected readonly qty = signal(1);
  protected readonly dragging = signal(false);
  private readonly index = signal(0);

  private readonly product = computed(() => this.products().find((p) => p.id === SITE_CONFIG.heroProductId));
  private readonly collection = computed(() => this.collections().find((c) => c.id === this.product()?.collectionId));
  private readonly minPrice = computed(() => Math.min(...(this.collection()?.priceTiers.map((t) => t.unitPrice) ?? [0])));
  private readonly fmt = (n: number) => '$' + n.toLocaleString('es-CO');

  protected readonly price = computed(() => this.fmt(this.collection()?.priceTiers[0]?.unitPrice ?? 0));

  /** Textos de las tres variantes, con datos reales del catálogo. */
  private readonly variants = computed(() => [
    { name: this.product()?.name ?? 'Crema Verde', spec: `Gorra ajustable · ${this.price()}` },
    { name: `Desde ${this.fmt(this.minPrice())}`, spec: 'Llevando 6 o más gorras' },
    { name: 'Pedido por WhatsApp', spec: 'Sin formularios, directo al chat' },
  ]);
  protected readonly current = computed(() => this.variants()[this.index()]);

  // ---- referencias ----
  private readonly secRef = viewChild.required<ElementRef<HTMLElement>>('sec');
  private readonly estiloRef = viewChild.required<ElementRef<HTMLElement>>('estilo');
  private readonly urbanoRef = viewChild.required<ElementRef<HTMLElement>>('urbano');
  private readonly capRef = viewChild.required<ElementRef<HTMLElement>>('cap');
  private readonly videoRef = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private readonly variantRef = viewChild.required<ElementRef<HTMLElement>>('variant');
  private readonly nameRef = viewChild.required<ElementRef<HTMLElement>>('nameBlock');
  private readonly descRef = viewChild.required<ElementRef<HTMLElement>>('desc');
  private readonly arrowsRef = viewChild.required<ElementRef<HTMLElement>>('arrows');
  private readonly barRef = viewChild.required<ElementRef<HTMLElement>>('bar');
  private readonly buyRef = viewChild.required<ElementRef<HTMLButtonElement>>('buy');

  // ---- estado del motor ----
  private u = 1;
  private busy = true;
  private queued: number | null = null;
  private autoTimer: ReturnType<typeof setTimeout> | undefined;
  private inView = true;
  private dragX = 0;
  private startX = 0;
  private startY = 0;
  private down = false;
  private reduce = false;
  private buyQueued = false;

  constructor() {
    afterNextRender(() => this.boot());
  }

  protected geo(key: GeoKey): string {
    return POS[this.layout()][key];
  }

  protected setQty(n: number): void {
    this.qty.set(Math.min(9, Math.max(1, n)));
  }

  protected onKey(e: KeyboardEvent): void {
    if (!this.inView || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.key === 'ArrowRight') this.go(1);
    else if (e.key === 'ArrowLeft') this.go(-1);
  }

  private get sec(): HTMLElement {
    return this.secRef().nativeElement;
  }
  private get cap(): HTMLElement {
    return this.capRef().nativeElement;
  }

  // ---------- Arranque ----------
  private boot(): void {
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.measure();
    this.sec.style.setProperty('--bg', BACKGROUNDS[0]);

    const ro = new ResizeObserver(() => {
      this.measure();
      if (!this.busy) this.setCap(0, 0);
    });
    ro.observe(this.sec);
    const io = new IntersectionObserver((en) => (this.inView = en.some((x) => x.isIntersecting)), { threshold: 0.3 });
    io.observe(this.sec);
    this.destroyRef.onDestroy(() => {
      ro.disconnect();
      io.disconnect();
      clearTimeout(this.autoTimer);
    });
    this.bindDrag();

    const video = this.videoRef().nativeElement;
    video.muted = true;
    video.play().catch(() => undefined);

    const videoReady = new Promise<void>((r) =>
      video.readyState >= 2 ? r() : video.addEventListener('loadeddata', () => r(), { once: true }),
    );
    void Promise.race([Promise.all([document.fonts.ready, videoReady]), wait(4000)]).then(() =>
      this.reduce ? this.showAll() : this.intro(),
    );
  }

  /** Calcula --u y el diseño (escritorio o vertical). */
  private measure(): void {
    const portrait = matchMedia('(orientation: portrait) and (max-width: 1100px)').matches;
    const fw = portrait ? 390 : 1440;
    const fh = portrait ? 844 : 900;
    this.u = Math.min(this.sec.clientWidth / fw, this.sec.clientHeight / fh);
    this.sec.style.setProperty('--u', this.u + 'px');
    const next = portrait ? 'p' : 'd';
    if (this.layout() !== next) this.layout.set(next);
  }

  // ---------- Motor ----------
  /** Interpola con easing. Siempre termina (respaldo por tiempo si la página está oculta). */
  private tween(baseMs: number, cb: (e: number, raw: number) => void, ease: Ease = E.out3): Promise<void> {
    const ms = baseMs * SLOW;
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        cb(ease(1), 1);
        resolve();
      };
      const t0 = performance.now();
      const tick = (now: number) => {
        if (done) return;
        const raw = Math.min(1, (now - t0) / ms);
        cb(ease(raw), raw);
        if (raw < 1) requestAnimationFrame(tick);
        else finish();
      };
      requestAnimationFrame(tick);
      setTimeout(finish, ms + 120);
    });
  }

  private setCap(x: number, y: number, rot = 0, blur = 0): void {
    const cap = this.cap;
    cap.style.transform = x || y || rot ? `translate(${x}px, ${y}px) rotate(${rot}deg)` : '';
    if (blur > 0.4) {
      document.getElementById('hero-vb-blur')?.setAttribute('stdDeviation', `0 ${blur}`);
      cap.style.filter = 'url(#hero-vb)';
    } else {
      cap.style.filter = '';
    }
  }

  /** Distancia de la gorra, en reposo, al borde superior de la portada. */
  private restTop(): number {
    const sr = this.sec.getBoundingClientRect();
    return this.cap.offsetTop + (this.cap.offsetParent === this.sec ? 0 : -sr.top);
  }

  /** La gorra baja desde arriba de la pantalla hasta su sitio. */
  private async dropIn(ms: number): Promise<void> {
    const startY = -(this.restTop() + this.cap.offsetHeight + 40);
    this.cap.style.visibility = 'visible';
    let prev = startY;
    await this.tween(
      ms,
      (e, raw) => {
        const y = startY * (1 - e);
        const blur = raw < 0.6 ? Math.min(12 * this.u, Math.abs(y - prev) * 0.45) : 0;
        prev = y;
        this.setCap(0, y, 0, blur);
      },
      E.land,
    );
    this.setCap(0, 0);
  }

  /** La gorra sale por abajo de la pantalla. */
  private async fallOut(ms: number): Promise<void> {
    const endY = this.sec.clientHeight - this.restTop() + 80;
    let prev = 0;
    await this.tween(
      ms,
      (e) => {
        const y = endY * e;
        this.setCap(0, y, 0, Math.min(12 * this.u, Math.abs(y - prev) * 0.45));
        prev = y;
      },
      E.in3s,
    );
    this.cap.style.visibility = 'hidden';
    this.setCap(0, 0);
  }

  private fade(el: HTMLElement, from: number, to: number, ms: number, rise = 0): Promise<void> {
    return this.tween(ms, (e) => {
      el.style.opacity = String(from + (to - from) * e);
      el.style.transform = rise ? `translateY(${rise * this.u * (1 - e)}px)` : '';
    });
  }

  // ---------- Intro ----------
  private async intro(): Promise<void> {
    const est = this.estiloRef().nativeElement;
    const urb = this.urbanoRef().nativeElement;
    const sw = this.sec.clientWidth;
    const eRect = est.getBoundingClientRect();
    const uRect = urb.getBoundingClientRect();

    for (const r of [this.variantRef(), this.arrowsRef(), this.barRef()]) void this.fade(r.nativeElement, 0, 1, 800, 16);
    await wait(300);
    void this.tween(
      950,
      (e, raw) => {
        est.style.opacity = String(Math.min(1, E.out3(raw) * 1.15));
        est.style.transform = `translateX(${-(eRect.right + 40) * (1 - e)}px)`;
      },
      E.out4,
    );
    await wait(700);
    void this.tween(
      950,
      (e, raw) => {
        urb.style.opacity = String(Math.min(0.93, E.out3(raw) * 1.07));
        urb.style.transform = `translateX(${(sw - uRect.left + 40) * (1 - e)}px)`;
      },
      E.out4,
    );
    const drop = this.dropIn(1000);
    await wait(500);
    void this.fade(this.descRef().nativeElement, 0, 0.86, 900, 10);
    await drop;
    this.idle();
  }

  private showAll(): void {
    this.estiloRef().nativeElement.style.opacity = '1';
    this.urbanoRef().nativeElement.style.opacity = '.93';
    for (const r of [this.variantRef(), this.arrowsRef(), this.barRef()]) r.nativeElement.style.opacity = '1';
    this.descRef().nativeElement.style.opacity = '.86';
    this.cap.style.visibility = 'visible';
    this.busy = false;
  }

  // ---------- Cambio de variante ----------
  private arm(delay: number): void {
    if (this.reduce) return;
    clearTimeout(this.autoTimer);
    this.autoTimer = setTimeout(() => {
      if (this.busy || this.down || !this.inView || document.hidden) return this.arm(600);
      void this.switchTo((this.index() + 1) % 3);
    }, delay * 1.3);
  }

  protected go(dir: number): void {
    const base = this.queued ?? this.index();
    const target = (base + dir + 3) % 3;
    if (this.busy) {
      this.queued = target === this.index() ? null : target;
      return;
    }
    if (target !== this.index()) void this.switchTo(target);
  }

  /** 0 ms: nada · 260: sale la gorra · 620: cambia el fondo y el texto · 820: entra la nueva (950 ms). */
  private async switchTo(target: number): Promise<void> {
    this.busy = true;
    clearTimeout(this.autoTimer);
    if (this.reduce) {
      this.sec.style.setProperty('--bg', BACKGROUNDS[target]);
      this.index.set(target);
      this.busy = false;
      return;
    }
    await wait(260);
    const out = this.fallOut(700);
    await wait(360);
    this.sec.style.setProperty('--bg', BACKGROUNDS[target]);
    void this.swapText(target);
    await wait(200);
    await out;
    await this.dropIn(950);
    await wait(350);
    this.idle();
  }

  /** Termina un movimiento: ejecuta lo que quedó en cola o reanuda el automático. */
  private idle(): void {
    this.busy = false;
    if (this.buyQueued) {
      this.buyQueued = false;
      void this.buyNow();
      return;
    }
    const next = this.queued;
    this.queued = null;
    if (next !== null && next !== this.index()) void this.switchTo(next);
    else this.arm(2300);
  }

  private async swapText(target: number): Promise<void> {
    const el = this.nameRef().nativeElement;
    await this.tween(
      320,
      (e) => {
        el.style.opacity = String(1 - e);
        el.style.transform = `translateY(${-10 * this.u * e}px)`;
      },
      E.in2,
    );
    this.index.set(target);
    await this.tween(650, (e) => {
      el.style.opacity = String(e);
      el.style.transform = `translateY(${12 * this.u * (1 - e)}px)`;
    });
    el.style.transform = '';
  }

  // ---------- Arrastrar ----------
  private bindDrag(): void {
    const sec = this.sec;
    sec.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('a,button')) return;
      this.down = true;
      this.startX = e.clientX;
      this.startY = e.clientY;
      this.dragX = 0;
    });
    sec.addEventListener('pointermove', (e) => {
      if (!this.down) return;
      const dx = e.clientX - this.startX;
      const dy = e.clientY - this.startY;
      if (!this.dragging() && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        this.dragging.set(true);
        clearTimeout(this.autoTimer);
      }
      if (this.dragging() && !this.busy) {
        this.dragX = dx;
        this.setCap(dx * 0.35, 0, (dx / this.u) * 0.012);
      }
    });
    const end = () => {
      if (!this.down) return;
      this.down = false;
      const was = this.dragging();
      this.dragging.set(false);
      if (!was) return;
      if (Math.abs(this.dragX) > 60 * this.u) {
        this.go(this.dragX < 0 ? 1 : -1);
      } else if (!this.busy) {
        const from = this.dragX;
        void this.tween(520, (e) => this.setCap(from * 0.35 * (1 - e), 0, (from / this.u) * 0.012 * (1 - e)));
        this.arm(2300);
      }
    };
    sec.addEventListener('pointerup', end);
    sec.addEventListener('pointercancel', end);
  }

  // ---------- Comprar ----------
  protected async buyNow(): Promise<void> {
    const product = this.product();
    const collection = this.collection();
    if (!product || !collection) return;
    const add = () => {
      for (let i = 0; i < this.qty(); i++) this.cart.add(product, collection, false);
    };
    if (this.reduce) return add();
    if (this.busy) {
      this.buyQueued = true;
      return;
    }
    this.busy = true;
    clearTimeout(this.autoTimer);
    const btn = this.buyRef().nativeElement;
    btn.disabled = true;

    const cartEl = document.querySelector<HTMLElement>('button[aria-label^="Abrir carrito"]');
    const video = this.videoRef().nativeElement;
    const r = this.cap.getBoundingClientRect();

    // Copia fija de la gorra: un cuadro del video recortado como se ve en pantalla.
    const flyer = document.createElement('canvas');
    flyer.width = Math.round(r.width);
    flyer.height = Math.round(r.height);
    const side = Math.min(video.videoWidth, video.videoHeight);
    if (side) {
      flyer.getContext('2d')?.drawImage(video, 0, (video.videoHeight - side) / 2, side, side, 0, 0, flyer.width, flyer.height);
    }
    Object.assign(flyer.style, {
      position: 'fixed',
      left: r.left + 'px',
      top: r.top + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
      zIndex: '45',
      pointerEvents: 'none',
      mixBlendMode: 'screen',
      transformOrigin: '50% 50%',
      webkitMaskImage: getComputedStyle(this.cap).webkitMaskImage,
      maskImage: getComputedStyle(this.cap).maskImage,
    });
    document.body.appendChild(flyer);
    this.cap.style.visibility = 'hidden';

    if (cartEl) {
      const c = cartEl.getBoundingClientRect();
      const sx = r.left + r.width / 2;
      const sy = r.top + r.height / 2;
      const ex = c.left + c.width / 2;
      const ey = c.top + c.height / 2;
      const cx = sx + (ex - sx) * 0.35;
      const cy = Math.min(sy, ey) - 0.35 * r.height;
      const sEnd = Math.max(0.05, (c.width * 0.55) / r.width);
      await this.tween(
        1200,
        (e, raw) => {
          const x = (1 - e) ** 2 * sx + 2 * (1 - e) * e * cx + e * e * ex;
          const y = (1 - e) ** 2 * sy + 2 * (1 - e) * e * cy + e * e * ey;
          const s = 1 + (sEnd - 1) * E.out3(raw);
          flyer.style.transform = `translate(${x - sx}px, ${y - sy}px) rotate(${-16 * e}deg) scale(${s})`;
          flyer.style.opacity = String(raw > 0.9 ? (1 - raw) * 10 : 1);
        },
        E.io3,
      );
      cartEl.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)', offset: 0.35 }, { transform: 'scale(1)' }], {
        duration: 700,
        easing: 'cubic-bezier(.34,1.4,.64,1)',
      });
    }
    flyer.remove();
    add();
    await wait(250);
    await this.dropIn(950);
    await wait(300);
    btn.disabled = false;
    this.idle();
  }
}
