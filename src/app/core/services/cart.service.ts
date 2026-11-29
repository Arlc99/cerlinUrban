import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Collection, Product } from '../../models/product.model';
import { WhatsappService } from './whatsapp.service';

export interface CartLine {
  product: Product;
  collection: Collection;
  qty: number;
}

const STORAGE_KEY = 'cerlinurban-cart';

/** Precio por unidad según la cantidad total de gorras de la colección. */
export function unitPriceFor(collection: Collection, totalQty: number): number {
  const tiers = [...collection.priceTiers].sort((a, b) => a.quantity - b.quantity);
  let price = tiers[0]?.unitPrice ?? 0;
  for (const t of tiers) if (totalQty >= t.quantity) price = t.unitPrice;
  return price;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly wa = inject(WhatsappService);

  readonly lines = signal<CartLine[]>(this.load());
  readonly open = signal(false);

  readonly count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));

  /** Cantidad total por colección (la escala de precios depende de ella). */
  private readonly qtyByCollection = computed(() => {
    const map = new Map<string, number>();
    for (const l of this.lines()) {
      map.set(l.collection.id, (map.get(l.collection.id) ?? 0) + l.qty);
    }
    return map;
  });

  readonly priced = computed(() =>
    this.lines().map((l) => {
      const unit = unitPriceFor(l.collection, this.qtyByCollection().get(l.collection.id) ?? 0);
      return { ...l, unit, subtotal: unit * l.qty };
    }),
  );

  readonly total = computed(() => this.priced().reduce((sum, l) => sum + l.subtotal, 0));

  constructor() {
    effect(() => {
      const data = JSON.stringify(this.lines());
      try {
        localStorage.setItem(STORAGE_KEY, data);
      } catch {
        /* almacenamiento no disponible: el carrito sigue funcionando en memoria */
      }
    });
  }

  add(product: Product, collection: Collection, openPanel = true): void {
    this.lines.update((lines) => {
      const i = lines.findIndex((l) => l.product.id === product.id);
      if (i === -1) return [...lines, { product, collection, qty: 1 }];
      return lines.map((l, idx) => (idx === i ? { ...l, qty: l.qty + 1 } : l));
    });
    if (openPanel) this.open.set(true);
  }

  setQty(productId: string, qty: number): void {
    if (qty <= 0) return this.remove(productId);
    this.lines.update((lines) => lines.map((l) => (l.product.id === productId ? { ...l, qty } : l)));
  }

  remove(productId: string): void {
    this.lines.update((lines) => lines.filter((l) => l.product.id !== productId));
  }

  clear(): void {
    this.lines.set([]);
  }

  /** Cuántas gorras faltan para llegar a la siguiente escala de precio de la colección. */
  nextTier(collection: Collection): { missing: number; unitPrice: number } | null {
    const qty = this.qtyByCollection().get(collection.id) ?? 0;
    const next = [...collection.priceTiers]
      .sort((a, b) => a.quantity - b.quantity)
      .find((t) => t.quantity > qty);
    return next ? { missing: next.quantity - qty, unitPrice: next.unitPrice } : null;
  }

  /** Enlace de WhatsApp con el pedido completo. */
  checkoutLink(): string {
    const fmt = (n: number) => '$' + n.toLocaleString('es-CO');
    const rows = this.priced().map(
      (l) =>
        `- ${l.qty} x ${l.product.name} (${l.collection.name}): ${fmt(l.unit)} c/u = ${fmt(l.subtotal)}`,
    );
    return this.wa.link(
      ['Hola, quiero hacer este pedido en CerlinUrban:', ...rows, `Total: ${fmt(this.total())}`].join(
        '\n',
      ),
    );
  }

  private load(): CartLine[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? (parsed as CartLine[]) : [];
    } catch {
      return [];
    }
  }
}
