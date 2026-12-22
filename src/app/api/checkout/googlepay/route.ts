import { NextRequest, NextResponse } from "next/server";
import {
  buildServerOrderSummary,
  CheckoutItemInput,
  CheckoutCustomerInput,
} from "@/lib/mercadopago";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const items = body?.items as CheckoutItemInput[] | undefined;
    const customer = body?.customer as CheckoutCustomerInput | undefined;
    const promoCode = body?.promoCode as string | null | undefined;
    const paymentToken = body?.paymentToken as string | undefined;
    const cardDescription = body?.cardDescription as string | undefined;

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

    if (!paymentToken || typeof paymentToken !== "string") {
      return NextResponse.json(
        { error: "Falta el token de autorización de Google Pay." },
        { status: 400 }
      );
    }

    const summary = buildServerOrderSummary(items, promoCode);
    const environment =
      process.env.NEXT_PUBLIC_GOOGLE_PAY_ENVIRONMENT?.toUpperCase() ===
      "PRODUCTION"
        ? "PRODUCTION"
        : "TEST";
    const gateway =
      process.env.NEXT_PUBLIC_GOOGLE_PAY_GATEWAY?.trim() || "example";

    // Seguridad: no simular cobros reales si el usuario cambió a PRODUCTION sin gateway real
    if (environment === "PRODUCTION" && gateway === "example") {
      return NextResponse.json(
        {
          error:
            "Google Pay está en PRODUCTION pero falta conectar un procesador de pagos real (Stripe, dLocal, Adyen, etc.) en el servidor.",
        },
        { status: 501 }
      );
    }

    const orderNumber = `GPAY-${Date.now().toString().slice(-8)}`;

    console.log("[GooglePay Checkout] Orden autorizada:", {
      orderNumber,
      environment,
      gateway,
      total: summary.totalAmountFormatted,
      cardDescription: cardDescription || "Tarjeta Google Pay",
      customerEmail: customer.email,
      tokenLength: paymentToken.length,
    });

    return NextResponse.json({
      orderNumber,
      status: "approved",
      environment,
      cardDescription: cardDescription || "Tarjeta Google Pay",
      summary: {
        subtotal: summary.subtotal,
        discount: summary.discountAmount,
        shipping: summary.shippingCost,
        tax: summary.taxAmount,
        total: summary.totalAmount,
      },
    });
  } catch (error) {
    const err = error as Error;
    console.error("[GooglePay Checkout] Error:", err.message);
    return NextResponse.json(
      {
        error:
          err.message ||
          "No se pudo procesar el pago con Google Pay. Intenta nuevamente.",
      },
      { status: 500 }
    );
  }
}
