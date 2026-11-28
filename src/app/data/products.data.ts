import { Collection, Product } from '../models/product.model';

/**
 * Datos de prueba. Para añadir una colección: crear su carpeta en
 * `public/images/collections/<id>/`, declararla en COLLECTIONS y asignar
 * `collectionId` a sus gorras.
 */
export const COLLECTIONS: Collection[] = [
  {
    id: 'new-york',
    name: 'New York',
    description: 'Gorras ajustables de perfil alto en colores sólidos y combinados.',
    priceTiers: [
      { quantity: 1, unitPrice: 45000 },
      { quantity: 3, unitPrice: 40000 },
      { quantity: 6, unitPrice: 35000 },
    ],
  },
];

const NY = 'images/collections/new-york';

export const PRODUCTS: Product[] = [
  {
    id: 'ny-arena-bosque',
    collectionId: 'new-york',
    name: 'Arena Bosque',
    description: 'Corona arena con visera verde oscuro y bordado en relieve.',
    colorNames: ['Arena', 'Verde oscuro'],
    image: `${NY}/gorra_1.png`,
    imageAlt: 'Gorra arena con visera verde oscuro, vista frontal y trasera',
    colors: { body: '#c9b48a', brim: '#0f4a2a', accent: '#f1ede4' },
    isNew: true,
    isFeatured: true,
  },
  {
    id: 'ny-gris-noche',
    collectionId: 'new-york',
    name: 'Gris Noche',
    description: 'Gris con visera negra y detalle bordado en contraste.',
    colorNames: ['Gris', 'Negro'],
    image: `${NY}/gorra_2.png`,
    imageAlt: 'Gorra gris con visera negra, vista frontal y trasera',
    colors: { body: '#8d9094', brim: '#0c0c0d', accent: '#e0b400' },
    isFeatured: true,
  },
  {
    id: 'ny-verde-bosque',
    collectionId: 'new-york',
    name: 'Verde Bosque',
    description: 'Verde oscuro total con bordado a color en el frente.',
    colorNames: ['Verde oscuro'],
    image: `${NY}/gorra_3.png`,
    imageAlt: 'Gorra verde oscuro, vista frontal y trasera',
    colors: { body: '#1f4a2a', brim: '#1f4a2a', accent: '#f1ede4' },
    isFeatured: true,
  },
  {
    id: 'ny-cafe-total',
    collectionId: 'new-york',
    name: 'Café Total',
    description: 'Café monocromático con bordado tono sobre tono.',
    colorNames: ['Café'],
    image: `${NY}/gorra_4.png`,
    imageAlt: 'Gorra café con bordado tono sobre tono, vista frontal y trasera',
    colors: { body: '#3b2a22', brim: '#3b2a22', accent: '#3b2a22' },
    isNew: true,
  },
  {
    id: 'ny-crema-verde',
    collectionId: 'new-york',
    name: 'Crema Verde',
    description: 'Corona crema con visera verde oscuro y bordado grande.',
    colorNames: ['Crema', 'Verde oscuro'],
    image: `${NY}/gorra_5.png`,
    imageAlt: 'Gorra crema con visera verde oscuro, vista frontal',
    colors: { body: '#efe9da', brim: '#0f4a2a', accent: '#0f4a2a' },
    isNew: true,
  },
];
