import { NextRequest, NextResponse } from "next/server";
import {
  buildServerOrderSummary,
  createMercadoPagoCheckoutOrder,
  getAppBaseUrl,
  getMercadoPagoOrder,
  CheckoutItemInput,
  CheckoutCustomerInput,
} from "@/lib/mercadopago";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const items = body?.items as CheckoutItemInput[] | undefined;
    const customer = body?.customer as CheckoutCustomerInput | undefined;
    const promoCode = body?.promoCode as string | null | undefined;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "No hay productos en el carrito." },
        { status: 400 }
      );
    }

    if (!customer?.email || !customer?.fullName) {
      return NextResponse.json(
        { error: "Completa tu nombre y correo electrónico para continuar." },
        { status: 400 }
      );
    }

    const summary = buildServerOrderSummary(items, promoCode);
    const externalReference = `EST-${Date.now().toString().slice(-8)}`;
    const baseUrl = getAppBaseUrl(request.url);

    const mpOrder = await createMercadoPagoCheckoutOrder({
      externalReference,
      totalAmount: summary.totalAmountFormatted,
      items: summary.mpItems,
      payerEmail: customer.email.trim(),
      description: `Pedido ${externalReference} - Tienda Estoica`,
      baseUrl,
    });

    const checkoutUrl =
      mpOrder.checkout_url ||
      `https://www.mercadopago.com.ar/checkout/v1/redirect?order_id=${encodeURIComponent(
        mpOrder.id
      )}`;

    return NextResponse.json({
      orderId: mpOrder.id,
      externalReference,
      status: mpOrder.status,
      checkoutUrl,
      summary: {
        subtotal: summary.subtotal,
        discount: summary.discountAmount,
        shipping: summary.shippingCost,
        tax: summary.taxAmount,
        total: summary.totalAmount,
      },
    });
  } catch (error) {
    const err = error as Error & { status?: number; details?: unknown };
    console.error("[MercadoPago Checkout] Error:", err.message, err.details);
    return NextResponse.json(
      {
        error:
          err.message ||
          "No se pudo iniciar el pago con Mercado Pago. Intenta nuevamente.",
        details:
          process.env.NODE_ENV === "development" ? err.details : undefined,
      },
      { status: err.status && err.status >= 400 && err.status < 500 ? err.status : 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const orderId = request.nextUrl.searchParams.get("orderId")?.trim();
    if (!orderId) {
      return NextResponse.json(
        { error: "Falta el parámetro orderId." },
        { status: 400 }
      );
    }

    const order = await getMercadoPagoOrder(orderId);
    const firstPayment = order.transactions?.payments?.[0];

    return NextResponse.json({
      orderId: order.id,
      externalReference: order.external_reference,
      status: order.status,
      statusDetail: order.status_detail || firstPayment?.status_detail,
      paymentStatus: firstPayment?.status,
      totalAmount: order.total_amount,
    });
  } catch (error) {
    const err = error as Error;
    console.error("[MercadoPago Order Status] Error:", err.message);
    return NextResponse.json(
      { error: err.message || "Error consultando el estado de la orden." },
      { status: 500 }
    );
  }
}
