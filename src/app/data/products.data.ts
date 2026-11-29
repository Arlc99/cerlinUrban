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
  {
    id: 'sport',
    name: 'Sport',
    description: 'Gorras tipo trucker con malla trasera y perfil deportivo, ligeras y ventiladas.',
    // PRECIOS PROVISIONALES (iguales a New York): reemplazar por los reales de la colección Sport.
    priceTiers: [
      { quantity: 1, unitPrice: 45000 },
      { quantity: 3, unitPrice: 40000 },
      { quantity: 6, unitPrice: 35000 },
    ],
  },
];

const NY = 'images/collections/new-york';
const SPORT = 'images/collections/sport';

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
  {
    id: 'sport-azul-malla',
    collectionId: 'sport',
    name: 'Azul Malla',
    description: 'Frente azul con parche bordado y malla beige atrás para mayor ventilación.',
    colorNames: ['Azul', 'Beige'],
    image: `${SPORT}/sport_1.webp`,
    imageAlt: 'Gorra trucker azul con malla beige, vista frontal y trasera',
    colors: { body: '#2f3fb0', brim: '#2f3fb0', accent: '#d9c79a' },
    isNew: true,
  },
  {
    id: 'sport-camuflada',
    collectionId: 'sport',
    name: 'Camuflada',
    description: 'Estampado camuflado en tonos verde grisáceo con malla negra trasera.',
    colorNames: ['Camuflado', 'Negro'],
    image: `${SPORT}/sport_2.webp`,
    imageAlt: 'Dos gorras trucker camufladas con malla negra',
    colors: { body: '#5b6350', brim: '#5b6350', accent: '#f1ede4' },
    isNew: true,
  },
  {
    id: 'sport-arena-malla',
    collectionId: 'sport',
    name: 'Arena Malla',
    description: 'Frente crema con parche bordado en blanco y negro y malla color arena.',
    colorNames: ['Crema', 'Arena'],
    image: `${SPORT}/sport_3.webp`,
    imageAlt: 'Gorra trucker crema con malla color arena, vista frontal y trasera',
    colors: { body: '#efe3c4', brim: '#efe3c4', accent: '#1a1b1f' },
  },
  {
    id: 'sport-azul-rally',
    collectionId: 'sport',
    name: 'Azul Rally',
    description: 'Azul intenso con franja naranja y detalles en blanco, de perfil alto.',
    colorNames: ['Azul', 'Naranja'],
    image: `${SPORT}/sport_4.webp`,
    imageAlt: 'Gorra azul con franja naranja y estampados blancos',
    colors: { body: '#2f3fb0', brim: '#2f3fb0', accent: '#ff5f00' },
  },
];