import crypto from "crypto";
import {
  STORE_PRODUCTS,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  TAX_RATE,
  PROMO_CODES,
} from "@/lib/products";

const MP_API_BASE = "https://api.mercadopago.com";

export { PROMO_CODES };

export interface CheckoutItemInput {
  id: number;
  quantity: number;
}

export interface CheckoutCustomerInput {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode?: string;
  notes?: string;
}

export interface MercadoPagoOrderItem {
  title: string;
  quantity: number;
  unit_price: string;
  external_code?: string;
  description?: string;
}

export interface MercadoPagoOrderResponse {
  id: string;
  type: string;
  processing_mode: string;
  status: string;
  status_detail?: string;
  external_reference?: string;
  total_amount: string;
  currency?: string;
  checkout_url?: string;
  config?: Record<string, unknown>;
  transactions?: {
    payments?: Array<{
      id?: string;
      status?: string;
      status_detail?: string;
      amount?: string;
    }>;
  };
}

function getAccessToken(): string {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  if (!token) {
    throw new Error(
      "Falta configurar MERCADOPAGO_ACCESS_TOKEN en las variables de entorno."
    );
  }
  return token;
}

export function getAppBaseUrl(requestUrl?: string): string {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, "");
  }
  if (requestUrl) {
    const parsed = new URL(requestUrl);
    return `${parsed.protocol}//${parsed.host}`;
  }
  return "http://localhost:3000";
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatMoney(value: number): string {
  return roundMoney(value).toFixed(2);
}

/**
 * Recalcula productos, descuento, envío e impuestos en el servidor
 * para que nunca dependa de los montos enviados desde el navegador.
 */
export function buildServerOrderSummary(
  rawItems: CheckoutItemInput[],
  promoCode?: string | null
) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("El carrito está vacío.");
  }

  const normalizedPromo = promoCode ? promoCode.trim().toUpperCase() : null;
  const promo = normalizedPromo ? PROMO_CODES[normalizedPromo] ?? null : null;
  const discountRate = promo ? promo.discountRate : 0;

  let subtotal = 0;
  const mpItems: MercadoPagoOrderItem[] = [];
  const resolvedItems: Array<{
    id: number;
    name: string;
    price: number;
    quantity: number;
    image: string;
    category: string;
  }> = [];

  for (const rawItem of rawItems) {
    const product = STORE_PRODUCTS.find((p) => p.id === Number(rawItem.id));
    if (!product) {
      throw new Error(`Producto no encontrado (ID: ${rawItem.id}).`);
    }
    if (!product.inStock) {
      throw new Error(`El producto "${product.name}" está agotado.`);
    }

    const quantity = Math.max(1, Math.min(99, Math.floor(Number(rawItem.quantity) || 1)));
    subtotal = roundMoney(subtotal + product.price * quantity);

    // Aplicar descuento proporcionalmente al precio unitario para que sum(items) === total_amount
    const effectiveUnitPrice = roundMoney(product.price * (1 - discountRate));

    resolvedItems.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
      image: product.image,
      category: product.category,
    });

    mpItems.push({
      title: product.name.slice(0, 100),
      description: product.category,
      external_code: `PROD-${product.id}`,
      quantity,
      unit_price: formatMoney(effectiveUnitPrice),
    });
  }

  const hasFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingCost = hasFreeShipping ? 0 : STANDARD_SHIPPING_COST;

  // Calcular subtotal con descuento exacto a partir de los items enviados a Mercado Pago
  const discountedSubtotal = roundMoney(
    mpItems.reduce(
      (sum, item) => sum + Number(item.unit_price) * item.quantity,
      0
    )
  );
  const discountAmount = roundMoney(Math.max(0, subtotal - discountedSubtotal));
  const taxAmount = roundMoney(discountedSubtotal * TAX_RATE);

  if (shippingCost > 0) {
    mpItems.push({
      title: "Envío estándar",
      external_code: "SHIPPING",
      quantity: 1,
      unit_price: formatMoney(shippingCost),
    });
  }

  if (taxAmount > 0) {
    mpItems.push({
      title: "Impuestos (16%)",
      external_code: "TAX-16",
      quantity: 1,
      unit_price: formatMoney(taxAmount),
    });
  }

  // total_amount DEBE coincidir exactamente con la suma de unit_price * quantity
  const totalAmount = roundMoney(
    mpItems.reduce(
      (sum, item) => sum + Number(item.unit_price) * item.quantity,
      0
    )
  );

  return {
    items: resolvedItems,
    mpItems,
    subtotal,
    discountAmount,
    promoCode: promo ? normalizedPromo : null,
    shippingCost,
    taxAmount,
    totalAmount,
    totalAmountFormatted: formatMoney(totalAmount),
  };
}

/**
 * Crea una orden de Checkout Pro usando la API de Orders (POST /v1/orders).
 */
export async function createMercadoPagoCheckoutOrder(params: {
  externalReference: string;
  totalAmount: string;
  items: MercadoPagoOrderItem[];
  payerEmail: string;
  description: string;
  baseUrl: string;
}): Promise<MercadoPagoOrderResponse> {
  const token = getAccessToken();
  const isHttps = params.baseUrl.startsWith("https://");

  const successUrl = `${params.baseUrl}/carrito?mp_status=approved&ref=${encodeURIComponent(
    params.externalReference
  )}`;
  const failureUrl = `${params.baseUrl}/carrito?mp_status=failure&ref=${encodeURIComponent(
    params.externalReference
  )}`;
  const pendingUrl = `${params.baseUrl}/carrito?mp_status=pending&ref=${encodeURIComponent(
    params.externalReference
  )}`;

  const onlineConfig: Record<string, string> = {
    success_url: successUrl,
    failure_url: failureUrl,
    pending_url: pendingUrl,
  };

  // Mercado Pago solo permite auto_return cuando las URLs son HTTPS públicas
  if (isHttps) {
    onlineConfig.auto_return = "approved";
  }

  const payload = {
    type: "online",
    processing_mode: "manual",
    total_amount: params.totalAmount,
    external_reference: params.externalReference,
    description: params.description.slice(0, 255),
    payer: {
      email: params.payerEmail,
    },
    items: params.items,
    config: {
      online: onlineConfig,
    },
  };

  const response = await fetch(`${MP_API_BASE}/v1/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      "X-Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      data?.errors?.[0]?.message ||
      data?.message ||
      `Error de Mercado Pago (${response.status})`;
    const error = new Error(errorMessage) as Error & {
      status?: number;
      details?: unknown;
    };
    error.status = response.status;
    error.details = data;
    throw error;
  }

  return data as MercadoPagoOrderResponse;
}

/**
 * Consulta una orden existente en Mercado Pago (GET /v1/orders/{id}).
 */
export async function getMercadoPagoOrder(
  orderId: string
): Promise<MercadoPagoOrderResponse> {
  const token = getAccessToken();

  const response = await fetch(
    `${MP_API_BASE}/v1/orders/${encodeURIComponent(orderId)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      data?.errors?.[0]?.message ||
      data?.message ||
      `No se pudo consultar la orden (${response.status})`;
    throw new Error(errorMessage);
  }

  return data as MercadoPagoOrderResponse;
}

/**
 * Valida la firma HMAC-SHA256 del header x-signature de Mercado Pago Webhooks.
 */
export function verifyMercadoPagoWebhookSignature(params: {
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string | null;
}): boolean {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim();
  // Si no se configuró clave secreta aún (pruebas iniciales), permitir consulta directa por API
  if (!secret) return true;
  if (!params.xSignature || !params.dataId) return false;

  const parts = params.xSignature.split(",");
  let ts = "";
  let hash = "";

  for (const part of parts) {
    const [rawKey, rawValue] = part.split("=");
    const key = rawKey?.trim();
    const value = rawValue?.trim();
    if (key === "ts" && value) ts = value;
    if (key === "v1" && value) hash = value;
  }

  if (!ts || !hash) return false;

  const manifestSegments = [`id:${params.dataId.toLowerCase()}`];
  if (params.xRequestId) {
    manifestSegments.push(`request-id:${params.xRequestId}`);
  }
  manifestSegments.push(`ts:${ts}`);
  const manifest = `${manifestSegments.join(";")};`;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(manifest)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(hash, "hex")
    );
  } catch {
    return false;
  }
}
