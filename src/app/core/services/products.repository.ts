import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { SITE_CONFIG } from '../config/site.config';
import { COLLECTIONS, PRODUCTS } from '../../data/products.data';
import { Collection, Product } from '../../models/product.model';

/** Contrato de acceso a datos. Se cambia de origen en `SITE_CONFIG.dataSource`. */
export abstract class ProductsRepository {
  abstract getProducts(): Observable<Product[]>;
  abstract getCollections(): Observable<Collection[]>;
}

@Injectable()
export class LocalProductsRepository extends ProductsRepository {
  getProducts(): Observable<Product[]> {
    return of(PRODUCTS);
  }
  getCollections(): Observable<Collection[]> {
    return of(COLLECTIONS);
  }
}

@Injectable()
export class HttpProductsRepository extends ProductsRepository {
  private readonly http = inject(HttpClient);

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${SITE_CONFIG.apiUrl}/products`);
  }
  getCollections(): Observable<Collection[]> {
    return this.http.get<Collection[]>(`${SITE_CONFIG.apiUrl}/collections`);
  }
}
