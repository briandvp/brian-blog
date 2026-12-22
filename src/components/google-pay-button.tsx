"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";

declare global {
  interface Window {
    google?: {
      payments?: {
        api?: {
          PaymentsClient: new (options: {
            environment: "TEST" | "PRODUCTION";
          }) => GooglePaymentsClient;
        };
      };
    };
  }
}

interface GooglePaymentsClient {
  isReadyToPay: (request: Record<string, unknown>) => Promise<{ result: boolean }>;
  createButton: (options: {
    onClick: () => void;
    buttonColor?: "default" | "black" | "white";
    buttonType?:
      | "book"
      | "buy"
      | "checkout"
      | "donate"
      | "order"
      | "pay"
      | "plain"
      | "subscribe";
    buttonSizeMode?: "static" | "fill";
    buttonLocale?: string;
    buttonRadius?: number;
  }) => HTMLElement;
  loadPaymentData: (
    request: Record<string, unknown>
  ) => Promise<GooglePayPaymentData>;
}

export interface GooglePayPaymentData {
  apiVersion: number;
  apiVersionMinor: number;
  paymentMethodData: {
    type: string;
    description?: string;
    info?: {
      cardNetwork?: string;
      cardDetails?: string;
    };
    tokenizationData: {
      type: string;
      token: string;
    };
  };
}

interface GooglePayButtonProps {
  totalPrice: number;
  disabled?: boolean;
  onBeforeClick?: () => boolean;
  onPaymentAuthorized: (paymentData: GooglePayPaymentData) => Promise<void>;
  onError?: (message: string) => void;
}

const GOOGLE_PAY_SCRIPT_SRC = "https://pay.google.com/gp/p/js/pay.js";

function loadGooglePayScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.payments?.api?.PaymentsClient) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GOOGLE_PAY_SCRIPT_SRC}"]`
    );
    if (existing) {
      if (window.google?.payments?.api?.PaymentsClient) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("No se pudo cargar el script de Google Pay.")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = GOOGLE_PAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("No se pudo cargar el script de Google Pay."));
    document.head.appendChild(script);
  });
}

export function GooglePayButton({
  totalPrice,
  disabled = false,
  onBeforeClick,
  onPaymentAuthorized,
  onError,
}: GooglePayButtonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const clientRef = useRef<GooglePaymentsClient | null>(null);
  const latestPropsRef = useRef({
    totalPrice,
    disabled,
    onBeforeClick,
    onPaymentAuthorized,
    onError,
  });

  latestPropsRef.current = {
    totalPrice,
    disabled,
    onBeforeClick,
    onPaymentAuthorized,
    onError,
  };

  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">(
    "loading"
  );
  const [isProcessing, setIsProcessing] = useState(false);

  const environment: "TEST" | "PRODUCTION" =
    process.env.NEXT_PUBLIC_GOOGLE_PAY_ENVIRONMENT?.toUpperCase() ===
    "PRODUCTION"
      ? "PRODUCTION"
      : "TEST";
  const merchantId =
    process.env.NEXT_PUBLIC_GOOGLE_PAY_MERCHANT_ID?.trim() || "12345678901234567890";
  const merchantName =
    process.env.NEXT_PUBLIC_GOOGLE_PAY_MERCHANT_NAME?.trim() || "brianmep";
  const gateway =
    process.env.NEXT_PUBLIC_GOOGLE_PAY_GATEWAY?.trim() || "example";
  const gatewayMerchantId =
    process.env.NEXT_PUBLIC_GOOGLE_PAY_GATEWAY_MERCHANT_ID?.trim() ||
    "exampleGatewayMerchantId";
  const currencyCode =
    process.env.NEXT_PUBLIC_GOOGLE_PAY_CURRENCY?.trim() || "ARS";
  const countryCode =
    process.env.NEXT_PUBLIC_GOOGLE_PAY_COUNTRY?.trim() || "AR";

  useEffect(() => {
    let cancelled = false;

    const baseCardPaymentMethod = {
      type: "CARD",
      parameters: {
        allowedAuthMethods: ["PAN_ONLY", "CRYPTOGRAM_3DS"],
        allowedCardNetworks: ["AMEX", "MASTERCARD", "VISA"],
      },
    };

    const initGooglePay = async () => {
      try {
        await loadGooglePayScript();
        if (cancelled || !window.google?.payments?.api?.PaymentsClient) {
          if (!cancelled) setStatus("unavailable");
          return;
        }

        const paymentsClient = new window.google.payments.api.PaymentsClient({
          environment,
        });
        clientRef.current = paymentsClient;

        const isReadyToPayRequest = {
          apiVersion: 2,
          apiVersionMinor: 0,
          allowedPaymentMethods: [baseCardPaymentMethod],
        };

        const readiness = await paymentsClient.isReadyToPay(isReadyToPayRequest);
        if (cancelled) return;

        if (!readiness.result) {
          setStatus("unavailable");
          return;
        }

        setStatus("ready");

        if (containerRef.current) {
          containerRef.current.innerHTML = "";
          const button = paymentsClient.createButton({
            buttonColor: "black",
            buttonType: "pay",
            buttonSizeMode: "fill",
            buttonLocale: "es",
            buttonRadius: 8,
            onClick: async () => {
              const {
                totalPrice: currentTotal,
                disabled: isDisabled,
                onBeforeClick: validateBefore,
                onPaymentAuthorized: handleAuthorized,
                onError: reportError,
              } = latestPropsRef.current;

              if (isDisabled) return;
              if (validateBefore && !validateBefore()) return;

              const paymentDataRequest = {
                apiVersion: 2,
                apiVersionMinor: 0,
                allowedPaymentMethods: [
                  {
                    ...baseCardPaymentMethod,
                    tokenizationSpecification: {
                      type: "PAYMENT_GATEWAY",
                      parameters: {
                        gateway,
                        gatewayMerchantId,
                      },
                    },
                  },
                ],
                merchantInfo: {
                  merchantId,
                  merchantName,
                },
                transactionInfo: {
                  totalPriceStatus: "FINAL",
                  totalPriceLabel: "Total",
                  totalPrice: currentTotal.toFixed(2),
                  currencyCode,
                  countryCode,
                },
              };

              setIsProcessing(true);
              try {
                const paymentData =
                  await paymentsClient.loadPaymentData(paymentDataRequest);
                await handleAuthorized(paymentData);
              } catch (err: unknown) {
                const gpayError = err as {
                  statusCode?: string;
                  statusMessage?: string;
                  message?: string;
                };
                if (gpayError?.statusCode === "CANCELED") {
                  // El usuario cerró la ventana de Google Pay manualmente
                  return;
                }
                const message =
                  gpayError?.statusMessage ||
                  gpayError?.message ||
                  "No se pudo completar el pago con Google Pay.";
                reportError?.(message);
              } finally {
                setIsProcessing(false);
              }
            },
          });

          containerRef.current.appendChild(button);
        }
      } catch {
        if (!cancelled) setStatus("unavailable");
      }
    };

    initGooglePay();

    return () => {
      cancelled = true;
    };
  }, [
    environment,
    merchantId,
    merchantName,
    gateway,
    gatewayMerchantId,
    currencyCode,
    countryCode,
  ]);

  if (status === "unavailable") {
    return (
      <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
        <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
        <p>
          Google Pay no está disponible en este navegador. Prueba abrir el sitio
          en <strong>Google Chrome</strong> con una sesión de Google iniciada o
          elige <strong>Mercado Pago</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative min-h-[48px] w-full">
        {status === "loading" && (
          <div className="h-12 w-full rounded-lg bg-black/90 text-white flex items-center justify-center gap-2 text-sm font-medium">
            <Loader2 className="h-4 w-4 animate-spin" />
            Cargando Google Pay...
          </div>
        )}
        <div
          ref={containerRef}
          className={`w-full h-12 ${
            status === "loading" ? "hidden" : "block"
          } ${disabled || isProcessing ? "opacity-60 pointer-events-none" : ""}`}
        />
        {isProcessing && (
          <div className="mt-2 flex items-center justify-center gap-2 text-xs text-gray-600">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Procesando autorización de Google Pay...
          </div>
        )}
      </div>
    </div>
  );
}
