import { Injectable } from '@angular/core';
import { SITE_CONFIG } from '../config/site.config';
import { Product } from '../../models/product.model';

@Injectable({ providedIn: 'root' })
export class WhatsappService {
  private readonly base = `https://wa.me/${SITE_CONFIG.whatsapp.number}`;

  /** Enlace general, con mensaje opcional precargado. */
  link(message: string = SITE_CONFIG.whatsapp.defaultMessage): string {
    return `${this.base}?text=${encodeURIComponent(message)}`;
  }

  /** Enlace con mensaje automático sobre una gorra concreta. */
  productLink(product: Pick<Product, 'name'>, collectionName?: string): string {
    const col = collectionName ? ` de la colección ${collectionName}` : '';
    return this.link(
      `Hola, estoy interesado en la gorra ${product.name}${col}. ¿Me pueden brindar más información?`,
    );
  }
}
