// Función serverless (Vercel): crea la preferencia de pago de Mercado Pago con el total del carrito.
// El Access Token vive SOLO aquí, como variable de entorno MP_ACCESS_TOKEN (nunca en el frontend).
// Despliegue: Vercel > Project > Settings > Environment Variables > MP_ACCESS_TOKEN = APP_USR-...

const MAX_ITEMS = 50;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method-not-allowed' });
  }
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) return res.status(500).json({ error: 'not-configured' });

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const items = Array.isArray(b.items) ? b.items.slice(0, MAX_ITEMS) : [];
  const clean = items
    .map((i) => ({
      id: String(i.id ?? '').slice(0, 60),
      title: String(i.title ?? 'Gorra').slice(0, 120),
      quantity: Math.max(1, Math.min(99, Math.floor(Number(i.quantity) || 0))),
      unit_price: Number(i.unit_price),
      currency_id: 'COP',
    }))
    .filter((i) => Number.isFinite(i.unit_price) && i.unit_price > 0);
  if (!clean.length) return res.status(400).json({ error: 'empty-cart' });

  const origin = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
  const payer = b.payer || {};
  const ship = (b.shipments && b.shipments.receiver_address) || {};

  const preference = {
    items: clean,
    payer: {
      name: String(payer.name ?? '').slice(0, 80),
      email: String(payer.email ?? '').slice(0, 120),
      phone: { number: String(payer.phone?.number ?? '').slice(0, 20) },
      identification: { type: 'CC', number: String(payer.identification?.number ?? '').slice(0, 12) },
    },
    shipments: {
      receiver_address: {
        street_name: String(ship.street_name ?? '').slice(0, 120),
        city_name: String(ship.city_name ?? '').slice(0, 60),
        state_name: String(ship.state_name ?? '').slice(0, 60),
      },
    },
    metadata: b.metadata || {},
    back_urls: {
      success: `${origin}/pago/resultado?status=approved`,
      pending: `${origin}/pago/resultado?status=pending`,
      failure: `${origin}/pago/resultado?status=failure`,
    },
    auto_return: 'approved',
    external_reference: String(b.external_reference ?? '').slice(0, 64),
  };

  try {
    const r = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(preference),
    });
    const data = await r.json();
    if (!r.ok || !data.init_point) return res.status(502).json({ error: 'mp-failed' });
    return res.status(200).json({ init_point: data.init_point });
  } catch {
    return res.status(502).json({ error: 'mp-failed' });
  }
};
