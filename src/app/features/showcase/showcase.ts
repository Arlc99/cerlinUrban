import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideArrowRight, LucideShoppingBag } from '@lucide/angular';
import { CartService } from '../../core/services/cart.service';
import { ProductDetailService } from '../../core/services/product-detail.service';
import { ProductsService } from '../../core/services/products.service';
import { Collection, Product } from '../../models/product.model';
import { Reveal } from '../../shared/directives/reveal';

interface Item {
  product: Product;
  collection: Collection;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const EASE_OUT = 'cubic-bezier(.22,.61,.36,1)';
const SWAP_MS = 1200;
const HOLD_MS = 2000;
const USER_HOLD_MS = 6000;

/**
 * Vitrina de gorras en movimiento: cada pocos segundos la siguiente gorra vuela desde el
 * riel de la derecha hasta el centro, la foto cambia con un fundido y el título sube tras una máscara.
 * Todo el movimiento usa la Web Animations API.
 */
@Component({
  selector: 'app-showcase',
  imports: [Reveal, LucideArrowRight, LucideShoppingBag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items().length > 1) {
      <section id="movimiento" class="relative isolate overflow-hidden bg-ink-2 py-16 sm:py-24" aria-labelledby="titulo-movimiento">
        <div class="pointer-events-none absolute top-1/3 left-1/4 -z-10 size-96 rounded-full bg-signal/20 blur-3xl" aria-hidden="true"></div>
        <div class="pointer-events-none absolute right-0 bottom-0 -z-10 size-96 rounded-full bg-wa/15 blur-3xl" aria-hidden="true"></div>

        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div appReveal>
            <p class="mb-3 text-sm font-bold tracking-[0.3em] text-signal uppercase">En movimiento</p>
            <h2 id="titulo-movimiento" class="font-display text-5xl uppercase sm:text-6xl">Elige la tuya</h2>
          </div>

          <div
            #stage
            class="relative mx-auto mt-6 h-[570px] max-w-[460px] touch-pan-y overflow-hidden select-none lg:mt-10 lg:h-[640px] lg:max-w-none"
            role="region"
            aria-roledescription="carrusel"
            aria-label="Gorras destacadas"
            tabindex="0"
            (keydown)="onKey($event)"
          >
            <p class="sr-only" aria-live="polite">{{ current().product.name }}, {{ price() }}</p>

            <!-- Texto de la izquierda -->
            <div class="absolute top-2 left-1 z-20 w-[260px] lg:top-[140px] lg:left-0 lg:w-[330px]">
              <p class="text-[11px] font-bold tracking-[0.22em] text-muted uppercase">Nueva temporada</p>
              <div #titleMask class="relative mt-3 overflow-hidden lg:mt-4">
                <span class="block font-display text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.12] tracking-wide whitespace-nowrap uppercase"></span>
              </div>
              <div #priceMask class="relative mt-2 overflow-hidden lg:mt-3">
                <span class="block text-lg text-signal lg:text-2xl"></span>
              </div>
              <button
                type="button"
                data-pause
                class="mt-5 inline-flex h-11 items-center gap-3 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold tracking-wider uppercase shadow-lg shadow-black/20 backdrop-blur-xl transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-white/60 hover:bg-white/20 active:scale-95 lg:mt-6"
                (click)="openDetail()"
              >
                Ver gorra
                <svg lucideArrowRight class="size-4" aria-hidden="true"></svg>
              </button>
            </div>

            <!-- Fotos de la gorra puesta (se apilan y se funden) -->
            <div
              #plate
              class="absolute top-[184px] left-2 h-[300px] w-[240px] overflow-hidden rounded-xl border border-white/25 bg-bone shadow-2xl shadow-black/50 lg:top-[30px] lg:left-[calc(50%-260px)] lg:h-[500px] lg:w-[400px]"
            >
              @for (it of items(); track it.product.id; let i = $index) {
                <img
                  #plateImg
                  [src]="it.product.image"
                  [alt]="i === active() ? (it.product.imageAlt ?? 'Gorra ' + it.product.name) : ''"
                  width="640"
                  height="800"
                  draggable="false"
                  class="absolute inset-0 size-full object-cover"
                  [style.opacity]="i === 0 ? 1 : 0"
                />
              }
            </div>

            <!-- Posiciones del riel (solo medidas) -->
            <div #slot0 class="pointer-events-none invisible absolute top-[274px] right-[2px] h-[120px] w-[96px] lg:top-[174px] lg:right-auto lg:left-[calc(50%+170px)] lg:h-[212px] lg:w-[170px]"></div>
            <div #slot1 class="pointer-events-none invisible absolute top-[274px] right-[-92px] h-[120px] w-[96px] lg:top-[174px] lg:right-[-60px] lg:h-[212px] lg:w-[170px]"></div>

            <!-- Riel de gorras siguientes y gorra en vuelo -->
            <div #railLayer class="pointer-events-none absolute inset-0 z-10"></div>
            <div #flyLayer class="pointer-events-none absolute inset-0 z-30"></div>

            <!-- Paginación -->
            <div class="absolute top-[408px] right-1 z-10 flex gap-1 lg:top-[406px] lg:right-auto lg:left-[calc(50%+170px)] lg:gap-[5px]" role="group" aria-label="Elegir gorra">
              @for (it of items(); track it.product.id; let i = $index) {
                <button
                  type="button"
                  class="h-4 cursor-pointer py-[7px]"
                  [attr.aria-label]="'Ir a ' + it.product.name"
                  [attr.aria-current]="i === active()"
                  (click)="userGo(i)"
                >
                  <span
                    class="block h-[2px] rounded-full transition-all duration-[350ms]"
                    [class]="i === active() ? 'w-5 bg-bone' : 'w-[5px] bg-white/30'"
                  ></span>
                </button>
              }
            </div>

            <!-- Pista -->
            <p class="absolute right-0 bottom-[84px] z-10 hidden items-center gap-3 text-sm text-muted lg:flex">
              Arrastra para explorar
              <svg lucideArrowRight class="size-4" aria-hidden="true"></svg>
            </p>

            <!-- Barra del producto -->
            <div
              data-pause
              class="absolute bottom-3 left-1/2 z-20 flex h-[58px] w-[min(474px,calc(100%-24px))] -translate-x-1/2 items-center rounded-xl border border-white/25 bg-ink/70 py-0 pr-2 pl-3 shadow-xl shadow-black/40 backdrop-blur-xl lg:h-[60px]"
            >
              <div #pillInner class="flex min-w-0 flex-1 items-center">
                <span
                  class="size-10 shrink-0 rounded-md border border-white/20 bg-bone bg-cover bg-center lg:size-[42px]"
                  [style.background-image]="'url(' + current().product.image + ')'"
                ></span>
                <span class="ml-3 min-w-0 flex-1 leading-tight">
                  <span class="block truncate text-xs font-semibold tracking-wide uppercase lg:text-[13px]">{{ current().product.name }}</span>
                  <span class="mt-0.5 block truncate text-[11px] text-muted lg:text-xs">{{ current().product.colorNames.join(' · ') }}</span>
                </span>
                <span class="mr-3 text-[13px] lg:mr-6 lg:text-sm">{{ price() }}</span>
              </div>
              <button
                type="button"
                class="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-signal/50 bg-signal/30 px-3 text-[13px] font-bold text-white shadow-lg shadow-black/20 transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:border-signal hover:bg-signal/50 active:scale-95 lg:px-4 lg:text-sm"
                (click)="addToCart()"
              >
                <svg lucideShoppingBag class="size-4" aria-hidden="true"></svg>
                Agregar
              </button>
            </div>
          </div>
        </div>
      </section>
    }
  `,
})
export class Showcase {
  private readonly service = inject(ProductsService);
  private readonly cart = inject(CartService);
  private readonly detail = inject(ProductDetailService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly products = toSignal(this.service.getProducts(), { initialValue: [] as Product[] });
  private readonly collections = toSignal(this.service.getCollections(), { initialValue: [] as Collection[] });

  /** Gorras con foto y su colección. */
  protected readonly items = computed<Item[]>(() =>
    this.products()
      .filter((p) => p.image)
      .flatMap((product) => {
        const collection = this.collections().find((c) => c.id === product.collectionId);
        return collection ? [{ product, collection }] : [];
      }),
  );

  protected readonly active = signal(0);
  /** Gorra mostrada en la barra de abajo (cambia a mitad del movimiento). */
  private readonly shown = signal(0);
  protected readonly current = computed(() => this.items()[this.shown()] ?? this.items()[0]);
  protected readonly price = computed(() => this.priceOf(this.current()));

  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');
  private readonly plate = viewChild<ElementRef<HTMLElement>>('plate');
  private readonly plateImgs = viewChildren<ElementRef<HTMLImageElement>>('plateImg');
  private readonly slot0 = viewChild<ElementRef<HTMLElement>>('slot0');
  private readonly slot1 = viewChild<ElementRef<HTMLElement>>('slot1');
  private readonly railLayer = viewChild<ElementRef<HTMLElement>>('railLayer');
  private readonly flyLayer = viewChild<ElementRef<HTMLElement>>('flyLayer');
  private readonly titleMask = viewChild<ElementRef<HTMLElement>>('titleMask');
  private readonly priceMask = viewChild<ElementRef<HTMLElement>>('priceMask');
  private readonly pillInner = viewChild<ElementRef<HTMLElement>>('pillInner');

  private started = false;
  private busy = false;
  private queued: number | null = null;
  private holdUntil = 0;
  private hovering = false;
  private pressed = false;
  private inView = false;
  private dragged = false;
  private startX = 0;
  private startY = 0;
  private autoTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private readonly reduce =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    afterRenderEffect(() => {
      const n = this.items().length;
      if (n > 1 && this.plateImgs().length === n && this.stage() && !this.started) {
        this.started = true;
        this.init();
      }
    });
    this.destroyRef.onDestroy(() => {
      clearTimeout(this.autoTimer);
      this.timers.forEach((t) => clearTimeout(t));
    });
  }

  // ---------- Acciones de la interfaz ----------
  protected openDetail(): void {
    const c = this.current();
    this.detail.open(c.product, c.collection);
  }

  protected addToCart(): void {
    const c = this.current();
    this.cart.add(c.product, c.collection);
  }

  protected userGo(i: number): void {
    this.userInput();
    this.goTo(i);
  }

  protected onKey(e: KeyboardEvent): void {
    if (e.key === 'ArrowRight') this.userStep(1, e);
    else if (e.key === 'ArrowLeft') this.userStep(-1, e);
  }

  private userStep(dir: number, e?: Event): void {
    e?.preventDefault();
    this.userInput();
    this.step(dir);
  }

  private userInput(): void {
    this.holdUntil = performance.now() + USER_HOLD_MS;
  }

  // ---------- Arranque ----------
  private init(): void {
    const stage = this.stage()!.nativeElement;
    this.setText(0);

    // Pausas: puntero sobre elementos interactivos, puntero presionado, pestaña oculta o fuera de pantalla.
    stage.addEventListener('pointerover', (e) => {
      if ((e.target as Element).closest('[data-pause]')) this.hovering = true;
    });
    stage.addEventListener('pointerout', (e) => {
      this.hovering = !!(e.relatedTarget as Element | null)?.closest?.('[data-pause]');
    });
    stage.addEventListener('pointerdown', (e) => {
      this.pressed = true;
      this.dragged = false;
      this.startX = e.clientX;
      this.startY = e.clientY;
    });
    stage.addEventListener('pointermove', (e) => {
      if (this.pressed && Math.abs(e.clientX - this.startX) > 8) this.dragged = true;
    });
    const release = (e: PointerEvent) => {
      if (!this.pressed) return;
      this.pressed = false;
      const dx = e.clientX - this.startX;
      const dy = e.clientY - this.startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) this.userStep(dx < 0 ? 1 : -1);
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', () => (this.pressed = false));
    stage.addEventListener('pointerleave', () => (this.hovering = false));

    const io = new IntersectionObserver((entries) => (this.inView = entries.some((x) => x.isIntersecting)), {
      threshold: 0.25,
    });
    io.observe(stage);
    const ro = new ResizeObserver(() => {
      if (!this.busy) this.buildRail(false);
    });
    ro.observe(stage);
    this.destroyRef.onDestroy(() => {
      io.disconnect();
      ro.disconnect();
    });

    this.buildRail(false);
    this.schedule(HOLD_MS);
  }

  // ---------- Automático ----------
  private schedule(delay: number): void {
    clearTimeout(this.autoTimer);
    this.autoTimer = setTimeout(() => this.tick(), delay);
  }

  private tick(): void {
    if (this.busy) return;
    const now = performance.now();
    if (!this.inView || document.hidden || this.hovering || this.pressed) return this.schedule(500);
    if (now < this.holdUntil) return this.schedule(this.holdUntil - now + 50);
    this.step(1);
  }

  /** Avanza o retrocede una gorra desde donde va la vitrina (la cola, si hay un cambio en curso). */
  private step(dir: number): void {
    const n = this.items().length;
    const base = this.busy && this.queued !== null ? this.queued : this.active();
    this.goTo((base + dir + n) % n);
  }

  private goTo(target: number): void {
    if (this.busy) {
      this.queued = target === this.active() ? null : target;
      return;
    }
    if (target !== this.active()) this.swap(target);
  }

  // ---------- Cambio de gorra (1200 ms) ----------
  private swap(target: number): void {
    const from = this.active();
    const imgs = this.plateImgs().map((r) => r.nativeElement);
    const plateA = imgs[from];
    const plateT = imgs[target];
    this.busy = true;
    clearTimeout(this.autoTimer);

    if (this.reduce) {
      this.setText(target, false);
      plateA.style.opacity = '0';
      plateT.style.opacity = '1';
      this.active.set(target);
      this.shown.set(target);
      this.buildRail(false);
      this.finish(400);
      return;
    }

    // Capas: la gorra actual debajo, la nueva encima (empieza invisible).
    plateA.style.zIndex = '1';
    plateT.style.zIndex = '2';
    const fade = plateT.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 760,
      delay: 420,
      easing: 'cubic-bezier(.45,0,.25,1)',
      fill: 'both',
    });
    const commit = () => {
      plateT.style.opacity = '1';
      plateA.style.opacity = '0';
      plateT.style.zIndex = '1';
      plateA.style.zIndex = '0';
      fade.cancel();
    };
    fade.onfinish = commit;
    // Respaldo: si la pestaña estaba oculta las animaciones no avanzan, y el estado igual debe quedar limpio.
    this.later(commit, SWAP_MS - 10);

    this.setText(target, true);
    this.fly(target);

    // A los 600 ms: riel nuevo, paginación y barra del producto.
    this.later(() => {
      this.active.set(target);
      this.buildRail(true);
      this.swapPill(target);
    }, 600);
    this.finish(SWAP_MS);
  }

  private finish(ms: number): void {
    this.later(() => {
      this.busy = false;
      const next = this.queued;
      this.queued = null;
      if (next !== null && next !== this.active()) this.swap(next);
      else this.schedule(this.reduce ? HOLD_MS * 2 : HOLD_MS);
    }, ms);
  }

  /** La gorra del riel vuela hasta la foto central. */
  private fly(target: number): void {
    const rail = this.railLayer()!.nativeElement;
    const fly = this.flyLayer()!.nativeElement;
    const plate = this.rectOf(this.plate()!.nativeElement);
    let el = rail.querySelector<HTMLElement>(`[data-idx="${target}"]`);
    let fromRail = true;

    // Cada pieza se saca del riel para que la reconstrucción no corte el vuelo.
    rail.querySelectorAll<HTMLElement>('[data-idx]').forEach((p) => {
      if (p !== el) {
        p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 100, easing: 'linear', fill: 'forwards' });
      }
    });

    if (!el) {
      fromRail = false;
      const s = this.rectOf(this.slot0()!.nativeElement);
      el = this.makePack(target, s);
    }
    fly.appendChild(el);
    el.style.pointerEvents = 'none';
    el.style.borderRadius = '5px';

    const start = { x: parseFloat(el.style.left), y: parseFloat(el.style.top), w: parseFloat(el.style.width) };
    const k = plate.w / start.w;
    const flyer = el;
    flyer.animate(
      [
        { transform: 'translate(0px,0px) scale(1)' },
        { transform: `translate(${plate.x - start.x}px,${plate.y - start.y}px) scale(${k})` },
      ],
      { duration: 950, delay: 60, easing: 'cubic-bezier(.22,.9,.3,1)', fill: 'forwards' },
    );
    const op = flyer.animate(
      fromRail
        ? [{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0.6, offset: 0.72 }, { opacity: 0 }]
        : [{ opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 1, offset: 0.45 }, { opacity: 0.6, offset: 0.72 }, { opacity: 0 }],
      { duration: 1010, delay: 60, easing: 'ease-in-out', fill: 'forwards' },
    );
    op.onfinish = () => flyer.remove();
    this.later(() => flyer.remove(), 1100);
  }

  // ---------- Riel ----------
  private buildRail(enter: boolean): void {
    const rail = this.railLayer()?.nativeElement;
    if (!rail) return;
    rail.replaceChildren();
    const n = this.items().length;
    const slots = [this.slot0()!.nativeElement, this.slot1()!.nativeElement];
    const count = Math.min(2, n - 1);
    for (let s = 0; s < count; s++) {
      const idx = (this.active() + 1 + s) % n;
      const pack = this.makePack(idx, this.rectOf(slots[s]));
      rail.appendChild(pack);
      if (enter && !this.reduce) {
        pack.animate(
          [
            { transform: 'translateX(45px)', opacity: 0 },
            { transform: 'translateX(0)', opacity: 1 },
          ],
          { duration: 350, easing: EASE_OUT, fill: 'backwards' },
        );
        this.later(() => pack.getAnimations().forEach((a) => a.cancel()), 400);
      }
    }
  }

  private makePack(idx: number, r: Rect): HTMLButtonElement {
    const it = this.items()[idx];
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset['idx'] = String(idx);
    b.setAttribute('data-pause', '');
    b.setAttribute('aria-label', 'Ver ' + it.product.name);
    b.className =
      'pointer-events-auto absolute cursor-pointer overflow-hidden rounded-[5px] border border-white/30 bg-bone bg-cover bg-center shadow-xl shadow-black/40 transition-[border-color] duration-300 hover:border-white/70';
    Object.assign(b.style, {
      left: r.x + 'px',
      top: r.y + 'px',
      width: r.w + 'px',
      height: r.h + 'px',
      backgroundImage: `url("${it.product.image}")`,
      transformOrigin: '0 0',
    });
    b.addEventListener('click', () => {
      if (this.dragged) return;
      this.userInput();
      this.goTo(idx);
    });
    return b;
  }

  // ---------- Textos ----------
  private setText(target: number, animate = false): void {
    const it = this.items()[target];
    this.roll(this.titleMask()!.nativeElement, it.product.name, animate);
    this.roll(this.priceMask()!.nativeElement, this.priceOf(it), animate);
  }

  /** Sustituye el texto: el viejo sube y desaparece tras la máscara y el nuevo sube desde abajo. */
  private roll(mask: HTMLElement, text: string, animate: boolean): void {
    const old = mask.querySelector<HTMLElement>('span');
    if (!old) return;
    if (!animate || this.reduce) {
      old.textContent = text;
      return;
    }
    const nu = old.cloneNode(false) as HTMLElement;
    nu.textContent = text;
    old.style.position = 'absolute';
    old.style.left = '0';
    old.style.top = '0';
    mask.appendChild(nu);
    old
      .animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-105%)' }], {
        duration: 250,
        delay: 100,
        easing: 'cubic-bezier(.55,0,.8,.3)',
        fill: 'forwards',
      })
      .addEventListener('finish', () => old.remove());
    this.later(() => old.remove(), 420);
    nu.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], {
      duration: 450,
      delay: 350,
      easing: EASE_OUT,
      fill: 'backwards',
    });
  }

  private swapPill(target: number): void {
    const el = this.pillInner()?.nativeElement;
    if (!el || this.reduce) {
      this.shown.set(target);
      return;
    }
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
    this.later(() => this.shown.set(target), 160);
    this.later(() => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
    }, 220);
  }

  // ---------- Utilidades ----------
  private priceOf(it: Item): string {
    return '$' + (it.collection.priceTiers[0]?.unitPrice ?? 0).toLocaleString('es-CO');
  }

  /** Medidas de un elemento relativas al escenario. */
  private rectOf(el: HTMLElement): Rect {
    const s = this.stage()!.nativeElement.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  }

  private later(fn: () => void, ms: number): void {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
  }
}
