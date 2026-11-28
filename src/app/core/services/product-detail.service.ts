import { Injectable, signal } from '@angular/core';
import { Collection, Product } from '../../models/product.model';

export interface ProductDetail {
  product: Product;
  collection: Collection;
}

/** Estado de la ventana de detalle de una gorra. */
@Injectable({ providedIn: 'root' })
export class ProductDetailService {
  readonly current = signal<ProductDetail | null>(null);

  open(product: Product, collection: Collection): void {
    this.current.set({ product, collection });
  }

  close(): void {
    this.current.set(null);
  }
}
