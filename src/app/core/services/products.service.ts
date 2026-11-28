import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Collection, Product } from '../../models/product.model';
import { ProductsRepository } from './products.repository';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly repository = inject(ProductsRepository);

  getProducts(): Observable<Product[]> {
    return this.repository.getProducts();
  }

  getCollections(): Observable<Collection[]> {
    return this.repository.getCollections();
  }

  getFeatured(): Observable<Product[]> {
    return this.getProducts().pipe(map((list) => list.filter((p) => p.isFeatured)));
  }
}
