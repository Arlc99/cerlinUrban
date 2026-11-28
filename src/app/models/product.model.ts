export interface ProductColors {
  /** Color de la corona. */
  body: string;
  /** Color de la visera. */
  brim: string;
  /** Color del logo y detalles. */
  accent: string;
}

/** Precio por unidad al comprar desde `quantity` gorras. */
export interface PriceTier {
  quantity: number;
  unitPrice: number;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  /** Escala de precios de la colección, de menor a mayor cantidad. */
  priceTiers: PriceTier[];
}

export interface Product {
  id: string;
  collectionId: string;
  name: string;
  description: string;
  /** Colores de la gorra, para mostrar (p. ej. ['Arena', 'Verde oscuro']). */
  colorNames: string[];
  /** Ruta de la foto (p. ej. 'images/collections/new-york/gorra_1.png'). Si falta se usa una ilustración. */
  image?: string;
  imageAlt?: string;
  /** Colores usados por la ilustración de reemplazo. */
  colors: ProductColors;
  brim?: 'curved' | 'flat';
  isNew?: boolean;
  isFeatured?: boolean;
}
