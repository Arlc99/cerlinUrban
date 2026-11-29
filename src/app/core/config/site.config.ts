export interface SocialLink {
  label: string;
  url: string;
  icon: 'instagram' | 'tiktok' | 'facebook';
  /** Usuario visible, p. ej. '@cerlinurban'. */
  handle?: string;
}

export const SITE_CONFIG = {
  brand: 'CerlinUrban',

  whatsapp: {
    /** Número en formato internacional (57 = Colombia), sin "+" ni espacios. */
    number: '573142100069',
    defaultMessage: 'Hola, quiero información sobre las gorras de CerlinUrban.',
  },

  /** Redes sociales. REEMPLAZAR las URL por los perfiles oficiales; las vacías no se muestran. */
  social: [
    { label: 'Instagram', url: 'https://www.instagram.com/cerlinurban/', icon: 'instagram', handle: '@cerlinurban' },
    { label: 'TikTok', url: 'https://www.tiktok.com/', icon: 'tiktok' },
    { label: 'Facebook', url: 'https://www.facebook.com/', icon: 'facebook' },
  ] as SocialLink[],

  /** 'local' usa src/app/data/products.data.ts; 'api' consulta `${apiUrl}/products`. */
  dataSource: 'local' as 'local' | 'api',
  apiUrl: '/api',

  /**
   * Pagos con Mercado Pago. Las credenciales NUNCA van aquí (este archivo llega al navegador).
   * - createPreferenceUrl: dirección de TU servidor que crea la preferencia de pago y devuelve { init_point }.
   * - paymentLink: alternativa mientras no exista el servidor: un «link de pago» de Mercado Pago (monto fijo).
   * Si ambos están vacíos, la página de pago avisa que aún no está activo y ofrece enviar el pedido por WhatsApp.
   */
  payments: {
    createPreferenceUrl: '/api/crear-pago',
    paymentLink: 'https://link.mercadopago.com.co/jualu',
    currency: 'COP',
  },

  /** Foto principal del Hero (p. ej. 'images/hero.jpg'). Si es null se muestra una ilustración. */
  heroImage: 'images/collections/new-york/gorra_5.png' as string | null,
  /** Video 3D de la portada (fondo negro). Si es null se usa la foto o la ilustración. */
  heroVideo: 'videos/gorra-3d-2.mp4' as string | null,
  /** Gorra del catálogo que aparece en el video de la portada (la que se agrega al carrito). */
  heroProductId: 'ny-crema-verde',
  heroImageAlt: 'Gorra crema con visera verde oscuro girando en 3D',
};
