import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { SITE_CONFIG } from '../config/site.config';
import { CartService } from './cart.service';

export interface Payer {
  name: string;
  email: string;
  phone: string;
  cedula: string;
  department: string;
  city: string;
  address: string;
}

/** Lo que el servidor devuelve al crear la preferencia de pago. */
interface PreferenceResponse {
  init_point: string;
}

export type PaymentError = 'not-configured' | 'empty-cart' | 'failed';

/** Solo se redirige a dominios de Mercado Pago. */
const MERCADO_PAGO_HOST = /^([a-z0-9-]+\.)*mercadopago\.(com|com\.co|com\.ar|com\.mx|cl|com\.pe|com\.uy|com\.br)$/i;

/**
 * Pago con Mercado Pago.
 *
 * Las credenciales (Access Token) NUNCA van en el frontend. Por eso la preferencia de pago se crea en
 * un servidor propio: `SITE_CONFIG.payments.createPreferenceUrl` recibe el pedido por POST y responde
 * `{ "init_point": "https://www.mercadopago.com.co/checkout/..." }`. Hasta que exista ese servidor se
 * puede usar un «link de pago» de Mercado Pago (`paymentLink`), aunque con monto fijo.
 */
@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);
  private readonly cart = inject(CartService);

  readonly configured = !!(SITE_CONFIG.payments.createPreferenceUrl || SITE_CONFIG.payments.paymentLink);

  /** Crea el pago y lleva a la persona a la pasarela de Mercado Pago. Lanza un PaymentError si no puede. */
  async pay(payer: Payer): Promise<void> {
    const { createPreferenceUrl, paymentLink } = SITE_CONFIG.payments;
    const lines = this.cart.priced();
    if (!lines.length) throw 'empty-cart' satisfies PaymentError;

    if (createPreferenceUrl) {
      const origin = window.location.origin;
      const body = {
        items: lines.map((l) => ({
          id: l.product.id,
          title: `${l.product.name} (${l.collection.name})`,
          quantity: l.qty,
          unit_price: l.unit,
          currency_id: SITE_CONFIG.payments.currency,
        })),
        payer: {
          name: payer.name,
          email: payer.email,
          phone: { number: payer.phone },
          identification: { type: 'CC', number: payer.cedula },
          address: { street_name: payer.address },
        },
        shipments: {
          receiver_address: { street_name: payer.address, city_name: payer.city, state_name: payer.department },
        },
        metadata: { cedula: payer.cedula, department: payer.department, city: payer.city, address: payer.address },
        back_urls: {
          success: `${origin}/pago/resultado?status=approved`,
          pending: `${origin}/pago/resultado?status=pending`,
          failure: `${origin}/pago/resultado?status=failure`,
        },
        auto_return: 'approved',
        external_reference: crypto.randomUUID(),
      };
      try {
        const res = await firstValueFrom(this.http.post<PreferenceResponse>(createPreferenceUrl, body));
        this.redirect(res?.init_point);
        return;
      } catch {
        // Sin servidor no se puede enviar el total: el link de pago abre con monto libre ($0).
        throw 'failed' satisfies PaymentError;
      }
    }

    if (paymentLink) {
      this.redirect(paymentLink);
      return;
    }
    throw 'not-configured' satisfies PaymentError;
  }

  private redirect(url: string | undefined): void {
    try {
      const u = new URL(url ?? '');
      if (u.protocol === 'https:' && MERCADO_PAGO_HOST.test(u.hostname)) {
        window.location.href = u.toString();
        return;
      }
    } catch {
      /* URL inválida */
    }
    throw 'failed' satisfies PaymentError;
  }
}
