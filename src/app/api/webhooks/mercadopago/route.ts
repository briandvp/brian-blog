import { NextRequest, NextResponse } from "next/server";
import {
  getMercadoPagoOrder,
  verifyMercadoPagoWebhookSignature,
} from "@/lib/mercadopago";

export async function POST(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const queryDataId = url.searchParams.get("data.id");
    const topic = url.searchParams.get("type") || url.searchParams.get("topic");

    const body = await request.json().catch(() => ({}));
    const dataId =
      queryDataId ||
      (typeof body?.data?.id === "string" ? body.data.id : null) ||
      (typeof body?.id === "string" ? body.id : null);

    const xSignature = request.headers.get("x-signature");
    const xRequestId = request.headers.get("x-request-id");

    const isValidSignature = verifyMercadoPagoWebhookSignature({
      xSignature,
      xRequestId,
      dataId,
    });

    if (!isValidSignature) {
      console.warn("[MercadoPago Webhook] Firma x-signature inválida", {
        dataId,
        xRequestId,
      });
      return NextResponse.json(
        { error: "Firma inválida" },
        { status: 401 }
      );
    }

    const action = typeof body?.action === "string" ? body.action : "";
    const isOrderEvent =
      topic === "order" ||
      body?.type === "order" ||
      action.startsWith("order.");

    if (isOrderEvent && dataId) {
      try {
        const order = await getMercadoPagoOrder(dataId);
        console.log("[MercadoPago Webhook] Orden actualizada:", {
          orderId: order.id,
          externalReference: order.external_reference,
          status: order.status,
          statusDetail: order.status_detail,
          totalAmount: order.total_amount,
        });
      } catch (fetchErr) {
        console.error(
          "[MercadoPago Webhook] No se pudo consultar la orden:",
          fetchErr
        );
      }
    }

    // Responder siempre 200 rápido para evitar reintentos innecesarios
    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("[MercadoPago Webhook] Error:", error);
    return NextResponse.json(
      { error: "Error procesando webhook" },
      { status: 500 }
    );
  }
}
