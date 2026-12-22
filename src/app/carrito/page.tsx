"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart, CartItem } from "@/contexts/cart-context";
import { useAuth } from "@/contexts/auth-context";
import {
  STORE_PRODUCTS,
  FREE_SHIPPING_THRESHOLD,
  TAX_RATE,
  PROMO_CODES,
  StoreProduct,
} from "@/lib/products";
import { Button } from "@/components/ui/button";
import {
  GooglePayButton,
  GooglePayPaymentData,
} from "@/components/google-pay-button";
import { toast } from "sonner";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  CreditCard,
  Truck,
  ShieldCheck,
  Tag,
  CheckCircle2,
  Package,
  Banknote,
  Building2,
  X,
  Clock,
  AlertCircle,
  ExternalLink,
  Loader2,
  Wallet,
} from "lucide-react";

type CheckoutStep = "cart" | "checkout" | "confirmed";
type PaymentMethod = "mercadopago" | "googlepay" | "transfer" | "cod";
type PaymentStatusBanner = "approved" | "pending" | "failure";

interface OrderReceipt {
  orderNumber: string;
  mercadoPagoOrderId?: string;
  paymentDetails?: string;
  paymentStatus: "approved" | "pending";
  date: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  customer: {
    fullName: string;
    email: string;
    address: string;
    city: string;
    postalCode: string;
    notes: string;
  };
  paymentMethod: PaymentMethod;
}

const PENDING_MP_ORDER_KEY = "brian-blog-pending-mp-order";

function CarritoContent() {
  const {
    state,
    isHydrated,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    shippingCost,
    amountForFreeShipping,
    hasFreeShipping,
  } = useCart();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const canAccessStore = user?.role === "ADMIN" || user?.role === "AUTHOR";

  // Proteger el carrito igual que /tienda - solo ADMIN y AUTHOR pueden acceder
  useEffect(() => {
    if (authLoading) return;
    if (!canAccessStore) {
      router.replace("/");
    }
  }, [authLoading, canAccessStore, router]);

  const [step, setStep] = useState<CheckoutStep>("cart");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("mercadopago");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifyingReturn, setIsVerifyingReturn] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const handledReturnRef = useRef(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    address: "",
    city: "",
    postalCode: "",
    notes: "",
  });

  // Prellenar datos del usuario autenticado
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  // Manejar retorno desde Mercado Pago Checkout Pro
  useEffect(() => {
    if (!isHydrated || handledReturnRef.current) return;

    const mpStatus = searchParams.get(
      "mp_status"
    ) as PaymentStatusBanner | null;
    const urlOrderId = searchParams.get("order_id");
    const urlRef = searchParams.get("ref");

    if (!mpStatus && !urlOrderId) return;
    handledReturnRef.current = true;

    const processMercadoPagoReturn = async () => {
      setIsVerifyingReturn(true);
      try {
        let savedSnapshot: OrderReceipt | null = null;
        try {
          const raw = sessionStorage.getItem(PENDING_MP_ORDER_KEY);
          if (raw) {
            savedSnapshot = JSON.parse(raw) as OrderReceipt;
          }
        } catch {
          // Ignorar errores de sessionStorage
        }

        const orderIdToVerify = urlOrderId || savedSnapshot?.mercadoPagoOrderId;
        let resolvedStatus: PaymentStatusBanner = mpStatus || "pending";

        if (orderIdToVerify) {
          try {
            const res = await fetch(
              `/api/checkout/mercadopago?orderId=${encodeURIComponent(
                orderIdToVerify
              )}`
            );
            if (res.ok) {
              const data = await res.json();
              if (
                data.status === "processed" ||
                data.paymentStatus === "approved"
              ) {
                resolvedStatus = "approved";
              } else if (
                data.status === "failed" ||
                data.status === "canceled" ||
                data.paymentStatus === "rejected"
              ) {
                resolvedStatus = "failure";
              } else if (mpStatus === "approved") {
                resolvedStatus = "approved";
              } else {
                resolvedStatus = "pending";
              }
            }
          } catch {
            // Si falla la consulta de verificación, usar el estado de retorno de la URL
          }
        }

        if (resolvedStatus === "failure") {
          setCheckoutError(
            "El pago en Mercado Pago fue cancelado o rechazado. Puedes intentarlo nuevamente o elegir otro método de pago."
          );
          setStep("checkout");
          toast.error("El pago no se completó. Tu carrito sigue guardado.");
          return;
        }

        const finalReceipt: OrderReceipt = savedSnapshot
          ? {
              ...savedSnapshot,
              mercadoPagoOrderId:
                orderIdToVerify || savedSnapshot.mercadoPagoOrderId,
              paymentStatus:
                resolvedStatus === "approved" ? "approved" : "pending",
            }
          : {
              orderNumber: urlRef || `EST-${Date.now().toString().slice(-6)}`,
              mercadoPagoOrderId: orderIdToVerify || undefined,
              paymentStatus:
                resolvedStatus === "approved" ? "approved" : "pending",
              date: new Date().toLocaleDateString("es-ES", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }),
              items: [...state.items],
              subtotal: state.total,
              discount: 0,
              shipping: shippingCost,
              tax: state.total * TAX_RATE,
              total: state.total + shippingCost + state.total * TAX_RATE,
              customer: {
                fullName: user?.name || "Cliente",
                email: user?.email || "",
                address: "",
                city: "",
                postalCode: "",
                notes: "",
              },
              paymentMethod: "mercadopago",
            };

        setReceipt(finalReceipt);
        clearCart();
        setAppliedPromo(null);
        setStep("confirmed");

        try {
          sessionStorage.removeItem(PENDING_MP_ORDER_KEY);
        } catch {
          // Ignorar
        }

        if (resolvedStatus === "approved") {
          toast.success("¡Pago aprobado con Mercado Pago!");
        } else {
          toast.info("Tu pago quedó pendiente de acreditación.");
        }
      } finally {
        setIsVerifyingReturn(false);
      }
    };

    processMercadoPagoReturn();
  }, [
    isHydrated,
    searchParams,
    clearCart,
    shippingCost,
    state.items,
    state.total,
    user,
  ]);

  // Abrir paso de checkout automáticamente si llega con ?checkout=true
  useEffect(() => {
    if (
      isHydrated &&
      searchParams.get("checkout") === "true" &&
      !searchParams.get("mp_status") &&
      state.items.length > 0 &&
      step === "cart"
    ) {
      setStep("checkout");
    }
  }, [isHydrated, searchParams, state.items.length, step]);

  // Cálculos del pedido con descuento
  const discountRate = appliedPromo
    ? PROMO_CODES[appliedPromo]?.discountRate ?? 0
    : 0;
  const discountAmount = state.total * discountRate;
  const discountedSubtotal = Math.max(0, state.total - discountAmount);
  const taxAmount = discountedSubtotal * TAX_RATE;
  const finalTotal = discountedSubtotal + shippingCost + taxAmount;

  const progressPercentage = Math.min(
    100,
    (state.total / FREE_SHIPPING_THRESHOLD) * 100
  );

  // Productos recomendados que no están todavía en el carrito
  const recommendedProducts = useMemo(() => {
    const cartIds = new Set(state.items.map((i) => i.id));
    const filtered = STORE_PRODUCTS.filter((p) => !cartIds.has(p.id));
    return filtered.length > 0 ? filtered : STORE_PRODUCTS;
  }, [state.items]);

  const handleQuantityChange = (id: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(id);
      toast.info("Producto eliminado del carrito");
    } else {
      updateQuantity(id, newQuantity);
    }
  };

  const handleRemoveItem = (item: CartItem) => {
    removeItem(item.id);
    toast.info(`"${item.name}" eliminado del carrito`);
  };

  const handleClearCart = () => {
    clearCart();
    setAppliedPromo(null);
    setStep("cart");
    toast.info("Carrito vaciado");
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoInput("");
      toast.success(`Cupón ${code} aplicado (${PROMO_CODES[code].label})`);
    } else {
      toast.error("Cupón no válido. Prueba con ESTOICO10");
    }
  };

  const handleQuickAdd = (product: StoreProduct) => {
    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
      },
      { quantity: 1, openDrawer: false }
    );
    toast.success(`"${product.name}" agregado al carrito`);
  };

  const validateShippingForm = () => {
    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.address.trim() ||
      !formData.city.trim()
    ) {
      toast.error("Por favor completa todos los campos obligatorios de envío");
      return false;
    }
    return true;
  };

  const handleGooglePayAuthorized = async (
    paymentData: GooglePayPaymentData
  ) => {
    setCheckoutError(null);
    setIsSubmitting(true);

    try {
      const cardDescription =
        paymentData.paymentMethodData?.description ||
        [
          paymentData.paymentMethodData?.info?.cardNetwork,
          paymentData.paymentMethodData?.info?.cardDetails
            ? `•••• ${paymentData.paymentMethodData.info.cardDetails}`
            : "",
        ]
          .filter(Boolean)
          .join(" ") ||
        "Tarjeta Google Pay";

      const res = await fetch("/api/checkout/googlepay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: state.items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
          customer: formData,
          promoCode: appliedPromo,
          paymentToken: paymentData.paymentMethodData?.tokenizationData?.token,
          cardDescription,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        const message =
          data?.error || "No se pudo confirmar el pago con Google Pay.";
        setCheckoutError(message);
        toast.error(message);
        return;
      }

      const newReceipt: OrderReceipt = {
        orderNumber: data.orderNumber,
        paymentDetails: `${data.cardDescription} (${data.environment})`,
        paymentStatus: "approved",
        date: new Date().toLocaleDateString("es-ES", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        items: [...state.items],
        subtotal: data.summary?.subtotal ?? state.total,
        discount: data.summary?.discount ?? discountAmount,
        shipping: data.summary?.shipping ?? shippingCost,
        tax: data.summary?.tax ?? taxAmount,
        total: data.summary?.total ?? finalTotal,
        customer: { ...formData },
        paymentMethod: "googlepay",
      };

      setReceipt(newReceipt);
      clearCart();
      setAppliedPromo(null);
      setStep("confirmed");
      toast.success(`¡Pago aprobado con Google Pay (${data.orderNumber})!`);
    } catch {
      const message =
        "Error de conexión al procesar Google Pay. Intenta nuevamente.";
      setCheckoutError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (!validateShippingForm()) {
      return;
    }

    if (paymentMethod === "googlepay") {
      toast.info("Haz clic en el botón de Google Pay en el resumen para pagar");
      return;
    }

    setIsSubmitting(true);

    // Flujo real con Mercado Pago Checkout Pro (API de Orders)
    if (paymentMethod === "mercadopago") {
      try {
        const res = await fetch("/api/checkout/mercadopago", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: state.items.map((item) => ({
              id: item.id,
              quantity: item.quantity,
            })),
            customer: formData,
            promoCode: appliedPromo,
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.checkoutUrl) {
          const message =
            data?.error ||
            "No se pudo crear la orden en Mercado Pago. Verifica tus credenciales.";
          setCheckoutError(message);
          toast.error(message);
          setIsSubmitting(false);
          return;
        }

        const pendingSnapshot: OrderReceipt = {
          orderNumber: data.externalReference,
          mercadoPagoOrderId: data.orderId,
          paymentStatus: "pending",
          date: new Date().toLocaleDateString("es-ES", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }),
          items: [...state.items],
          subtotal: data.summary?.subtotal ?? state.total,
          discount: data.summary?.discount ?? discountAmount,
          shipping: data.summary?.shipping ?? shippingCost,
          tax: data.summary?.tax ?? taxAmount,
          total: data.summary?.total ?? finalTotal,
          customer: { ...formData },
          paymentMethod: "mercadopago",
        };

        try {
          sessionStorage.setItem(
            PENDING_MP_ORDER_KEY,
            JSON.stringify(pendingSnapshot)
          );
        } catch {
          // Ignorar si sessionStorage no está disponible
        }

        toast.success("Redirigiendo a Mercado Pago...");
        window.location.href = data.checkoutUrl;
        return;
      } catch {
        const message =
          "Error de conexión al comunicarse con Mercado Pago. Intenta nuevamente.";
        setCheckoutError(message);
        toast.error(message);
        setIsSubmitting(false);
        return;
      }
    }

    // Flujo manual (transferencia o contra entrega)
    const orderNumber = `EST-${Date.now().toString().slice(-6)}`;
    const newReceipt: OrderReceipt = {
      orderNumber,
      paymentStatus: "pending",
      date: new Date().toLocaleDateString("es-ES", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      items: [...state.items],
      subtotal: state.total,
      discount: discountAmount,
      shipping: shippingCost,
      tax: taxAmount,
      total: finalTotal,
      customer: { ...formData },
      paymentMethod,
    };

    setTimeout(() => {
      setReceipt(newReceipt);
      clearCart();
      setAppliedPromo(null);
      setIsSubmitting(false);
      setStep("confirmed");
      toast.success(`¡Pedido ${orderNumber} registrado!`);
    }, 450);
  };

  if (authLoading || !canAccessStore) {
    return null;
  }

  if (isVerifyingReturn) {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#42403e]" />
        <p className="text-gray-600 text-sm font-medium">
          Verificando el estado de tu pago en Mercado Pago...
        </p>
      </div>
    );
  }

  // Pantalla de confirmación del pedido
  if (step === "confirmed" && receipt) {
    const paymentLabels: Record<PaymentMethod, string> = {
      mercadopago: "Mercado Pago (Checkout Pro)",
      googlepay: "Google Pay",
      transfer: "Transferencia bancaria",
      cod: "Pago contra entrega",
    };

    const isPending = receipt.paymentStatus === "pending";

    return (
      <div className="min-h-screen bg-stone-50 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-[#42403e] text-white px-8 py-8 text-center">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  isPending
                    ? "bg-amber-500/20 border border-amber-400/40"
                    : "bg-emerald-500/20 border border-emerald-400/40"
                }`}
              >
                {isPending ? (
                  <Clock className="h-9 w-9 text-amber-300" />
                ) : (
                  <CheckCircle2 className="h-9 w-9 text-emerald-400" />
                )}
              </div>
              <h1 className="text-3xl font-bold mb-2">
                {isPending
                  ? "Pedido registrado (pago pendiente)"
                  : "¡Gracias por tu compra!"}
              </h1>
              <p className="text-gray-300">
                Tu orden{" "}
                <span className="text-[#D4AF37] font-semibold">
                  #{receipt.orderNumber}
                </span>{" "}
                fue registrada el {receipt.date}
              </p>
              {receipt.mercadoPagoOrderId && (
                <p className="text-xs text-gray-400 mt-1">
                  ID de orden Mercado Pago: {receipt.mercadoPagoOrderId}
                </p>
              )}
            </div>

            <div className="p-8 space-y-6">
              {/* Resumen de envío */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-50 rounded-lg p-5 border border-gray-200 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
                    Enviar a
                  </p>
                  <p className="font-semibold text-gray-900">
                    {receipt.customer.fullName}
                  </p>
                  <p className="text-gray-600">{receipt.customer.email}</p>
                  {receipt.customer.address && (
                    <p className="text-gray-600 mt-1">
                      {receipt.customer.address}, {receipt.customer.city}
                      {receipt.customer.postalCode
                        ? ` (${receipt.customer.postalCode})`
                        : ""}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
                    Método de pago
                  </p>
                  <p className="font-semibold text-gray-900">
                    {paymentLabels[receipt.paymentMethod]}
                  </p>
                  {receipt.paymentDetails && (
                    <p className="text-xs text-gray-600 mt-0.5">
                      {receipt.paymentDetails}
                    </p>
                  )}
                  <span
                    className={`inline-block mt-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full ${
                      isPending
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {isPending ? "Pendiente de confirmación" : "Pago aprobado"}
                  </span>
                  {receipt.customer.notes && (
                    <p className="text-gray-600 mt-2">
                      <span className="font-medium">Notas:</span>{" "}
                      {receipt.customer.notes}
                    </p>
                  )}
                </div>
              </div>

              {/* Productos comprados */}
              {receipt.items.length > 0 && (
                <div>
                  <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Package className="h-4 w-4 text-[#42403e]" />
                    Productos del pedido
                  </h2>
                  <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
                    {receipt.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 bg-white"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.image && (
                            <Image
                              src={item.image}
                              alt={item.name}
                              width={48}
                              height={48}
                              className="w-12 h-12 rounded object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Cantidad: {item.quantity} × $
                              {item.price.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <span className="font-semibold text-gray-900">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Totales */}
              <div className="border-t border-gray-200 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>${receipt.subtotal.toFixed(2)}</span>
                </div>
                {receipt.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Descuento</span>
                    <span>-${receipt.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Envío</span>
                  <span>
                    {receipt.shipping === 0
                      ? "Gratis"
                      : `$${receipt.shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Impuestos (16%)</span>
                  <span>${receipt.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span className="text-[#42403e]">
                    ${receipt.total.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  asChild
                  className="flex-1 bg-[#42403e] hover:bg-[#36312f] text-white h-11"
                >
                  <Link href="/tienda">Seguir explorando la tienda</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="flex-1 border-[#42403e] text-[#42403e] hover:bg-[#42403e] hover:text-white h-11"
                >
                  <Link href="/">Volver al inicio</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Carrito vacío
  if (isHydrated && state.items.length === 0) {
    return (
      <div className="min-h-screen bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <button
              type="button"
              onClick={() => router.push("/tienda")}
              className="flex items-center text-gray-600 hover:text-[#42403e] transition-colors mb-4 text-sm font-medium"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver a la tienda
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Mi Carrito</h1>
          </div>

          {/* Empty Cart Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center mb-12">
            <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-5">
              <ShoppingCart className="h-10 w-10 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Tu carrito está vacío
            </h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Aún no has agregado productos. Explora nuestra selección estoica o
              añade directamente alguno de los artículos destacados abajo.
            </p>
            <Link href="/tienda">
              <Button className="bg-[#42403e] hover:bg-[#36312f] text-white px-6 h-11">
                Ir a la tienda
              </Button>
            </Link>
          </div>

          {/* Productos destacados para agregar rápido */}
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-5">
              Productos destacados
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {STORE_PRODUCTS.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col"
                >
                  <Link
                    href={`/tienda/producto/${product.id}`}
                    className="block relative h-48 bg-gray-100"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-xs font-medium text-[#42403e] bg-stone-100 px-2 py-0.5 rounded w-fit mb-2">
                      {product.category}
                    </span>
                    <Link
                      href={`/tienda/producto/${product.id}`}
                      className="font-semibold text-gray-900 hover:text-[#42403e] mb-1"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <span className="text-lg font-bold text-[#42403e]">
                        ${product.price.toFixed(2)}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleQuickAdd(product)}
                        className="bg-[#42403e] hover:bg-[#36312f] text-white"
                      >
                        <ShoppingCart className="h-4 w-4 mr-1.5" />
                        Agregar
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header + indicador de pasos */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() =>
                step === "checkout" ? setStep("cart") : router.push("/tienda")
              }
              className="flex items-center text-gray-600 hover:text-[#42403e] transition-colors mb-3 text-sm font-medium"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {step === "checkout"
                ? "Volver a revisar el carrito"
                : "Seguir comprando en la tienda"}
            </button>
            <h1 className="text-3xl font-bold text-gray-900">
              {step === "checkout" ? "Finalizar Pedido" : "Mi Carrito"}
            </h1>
            <p className="text-gray-600 mt-1">
              {state.itemCount}{" "}
              {state.itemCount === 1 ? "producto" : "productos"} en tu carrito
            </p>
          </div>

          {/* Stepper */}
          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => setStep("cart")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-medium transition-colors ${
                step === "cart"
                  ? "bg-[#42403e] text-white"
                  : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                1
              </span>
              Carrito
            </button>
            <span className="text-gray-400">→</span>
            <button
              type="button"
              onClick={() => setStep("checkout")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-medium transition-colors ${
                step === "checkout"
                  ? "bg-[#42403e] text-white"
                  : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                2
              </span>
              Envío y pago
            </button>
          </div>
        </div>

        {/* Barra de envío gratis */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-8">
          <div className="flex items-center justify-between text-sm mb-2">
            <div className="flex items-center gap-2 font-medium text-gray-800">
              <Truck className="h-4 w-4 text-[#42403e]" />
              {hasFreeShipping ? (
                <span className="text-emerald-700">
                  ¡Envío gratuito desbloqueado para este pedido!
                </span>
              ) : (
                <span>
                  Agrega{" "}
                  <strong className="text-[#42403e]">
                    ${amountForFreeShipping.toFixed(2)}
                  </strong>{" "}
                  más para obtener envío gratis (pedidos desde $
                  {FREE_SHIPPING_THRESHOLD})
                </span>
              )}
            </div>
            <span className="text-xs font-semibold text-gray-500">
              {Math.round(progressPercentage)}%
            </span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                hasFreeShipping ? "bg-emerald-500" : "bg-[#D4AF37]"
              }`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Alerta de error en checkout / retorno fallido */}
        {checkoutError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-sm text-red-800">
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">No se pudo completar el pago</p>
              <p className="mt-0.5">{checkoutError}</p>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutError(null)}
              aria-label="Cerrar alerta"
              className="text-red-500 hover:text-red-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna izquierda: Productos o Formulario de Checkout */}
          <div className="lg:col-span-2 space-y-6">
            {step === "cart" ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Productos seleccionados
                  </h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearCart}
                    className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Vaciar carrito
                  </Button>
                </div>

                <div className="divide-y divide-gray-200">
                  {state.items.map((item) => (
                    <div key={item.id} className="p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <Link
                          href={`/tienda/producto/${item.id}`}
                          className="flex-shrink-0 block rounded-lg overflow-hidden border border-gray-200 w-24 h-24 bg-gray-100"
                        >
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              width={96}
                              height={96}
                              className="w-24 h-24 object-cover hover:scale-105 transition-transform"
                            />
                          ) : (
                            <div className="w-24 h-24 flex items-center justify-center">
                              <ShoppingCart className="h-8 w-8 text-gray-400" />
                            </div>
                          )}
                        </Link>

                        <div className="flex-1 min-w-0">
                          {item.category && (
                            <span className="inline-block text-xs font-medium text-[#42403e] bg-stone-100 px-2 py-0.5 rounded mb-1">
                              {item.category}
                            </span>
                          )}
                          <Link
                            href={`/tienda/producto/${item.id}`}
                            className="block text-lg font-semibold text-gray-900 hover:text-[#42403e] transition-colors truncate"
                          >
                            {item.name}
                          </Link>
                          <p className="text-sm text-gray-500 mt-0.5">
                            Precio unitario:{" "}
                            <span className="font-medium text-gray-700">
                              ${item.price.toFixed(2)}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <div className="flex items-center border border-gray-300 rounded-lg bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                handleQuantityChange(item.id, item.quantity - 1)
                              }
                              aria-label="Disminuir cantidad"
                              className="p-2 hover:bg-gray-100 transition-colors"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="px-4 py-1.5 border-x border-gray-300 min-w-[52px] text-center font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuantityChange(item.id, item.quantity + 1)
                              }
                              aria-label="Aumentar cantidad"
                              className="p-2 hover:bg-gray-100 transition-colors"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="text-right min-w-[78px]">
                            <p className="text-lg font-bold text-[#42403e]">
                              ${(item.price * item.quantity).toFixed(2)}
                            </p>
                          </div>

                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => handleRemoveItem(item)}
                            aria-label={`Eliminar ${item.name}`}
                            className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Formulario de Envío y Pago */
              <form
                id="checkout-form"
                onSubmit={handlePlaceOrder}
                className="space-y-6"
              >
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
                    <Truck className="h-5 w-5 text-[#42403e]" />
                    Datos de contacto y envío
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nombre completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) =>
                          setFormData({ ...formData, fullName: e.target.value })
                        }
                        placeholder="Marco Aurelio"
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#42403e] focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Correo electrónico *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="correo@ejemplo.com"
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#42403e] focus:border-transparent"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Dirección de entrega *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.address}
                        onChange={(e) =>
                          setFormData({ ...formData, address: e.target.value })
                        }
                        placeholder="Calle, número, departamento"
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#42403e] focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ciudad *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.city}
                        onChange={(e) =>
                          setFormData({ ...formData, city: e.target.value })
                        }
                        placeholder="Ciudad"
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#42403e] focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Código postal
                      </label>
                      <input
                        type="text"
                        value={formData.postalCode}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            postalCode: e.target.value,
                          })
                        }
                        placeholder="1000"
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#42403e] focus:border-transparent"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Notas del pedido (opcional)
                      </label>
                      <textarea
                        rows={2}
                        value={formData.notes}
                        onChange={(e) =>
                          setFormData({ ...formData, notes: e.target.value })
                        }
                        placeholder="Horario de entrega preferido o referencias..."
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#42403e] focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Método de pago */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-[#42403e]" />
                    Método de pago
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: "mercadopago" as const,
                        label: "Mercado Pago",
                        desc: "Tarjetas, dinero en cuenta y cuotas",
                        icon: CreditCard,
                        badge: "Recomendado",
                        accent: "mp" as const,
                      },
                      {
                        id: "googlepay" as const,
                        label: "Google Pay",
                        desc: "Pago rápido con tu cuenta de Google",
                        icon: Wallet,
                        badge: "Rápido",
                        accent: "gpay" as const,
                      },
                      {
                        id: "transfer" as const,
                        label: "Transferencia",
                        desc: "Bancaria directa",
                        icon: Building2,
                        badge: null,
                        accent: "default" as const,
                      },
                      {
                        id: "cod" as const,
                        label: "Contra entrega",
                        desc: "Paga al recibir",
                        icon: Banknote,
                        badge: null,
                        accent: "default" as const,
                      },
                    ].map((option) => {
                      const Icon = option.icon;
                      const selected = paymentMethod === option.id;
                      const selectedStyle =
                        option.accent === "mp"
                          ? "border-[#009ee3] bg-sky-50/70"
                          : option.accent === "gpay"
                            ? "border-black bg-zinc-50"
                            : "border-[#42403e] bg-stone-50";
                      const iconStyle =
                        option.accent === "mp"
                          ? "text-[#009ee3]"
                          : option.accent === "gpay"
                            ? "text-black"
                            : "text-[#42403e]";

                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => {
                            setCheckoutError(null);
                            setPaymentMethod(option.id);
                          }}
                          className={`p-4 rounded-lg border-2 text-left transition-all relative ${
                            selected
                              ? selectedStyle
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          {option.badge && (
                            <span
                              className={`absolute top-2 right-2 text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded text-white ${
                                option.accent === "mp"
                                  ? "bg-[#009ee3]"
                                  : "bg-black"
                              }`}
                            >
                              {option.badge}
                            </span>
                          )}
                          <Icon
                            className={`h-5 w-5 mb-2 ${
                              selected ? iconStyle : "text-gray-400"
                            }`}
                          />
                          <p className="font-semibold text-sm text-gray-900">
                            {option.label}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {option.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod === "mercadopago" && (
                    <div className="mt-4 p-3.5 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-start gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-[#009ee3] shrink-0 mt-0.5" />
                      <p>
                        Al continuar, serás redirigido al entorno seguro de{" "}
                        <strong>Mercado Pago (Checkout Pro)</strong> para
                        completar tu pago con tarjeta de crédito, débito o
                        dinero en cuenta.
                      </p>
                    </div>
                  )}

                  {paymentMethod === "googlepay" && (
                    <div className="mt-4 p-3.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs text-zinc-800 flex items-start gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-black shrink-0 mt-0.5" />
                      <p>
                        Paga en segundos con las tarjetas guardadas en{" "}
                        <strong>Google Pay</strong>.{" "}
                        {process.env.NEXT_PUBLIC_GOOGLE_PAY_ENVIRONMENT?.toUpperCase() !==
                          "PRODUCTION" && (
                          <span className="font-medium text-emerald-700">
                            Modo TEST activo: no se realizan cobros reales.
                          </span>
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* Recomendaciones en vista de carrito */}
            {step === "cart" && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  También te puede interesar
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {recommendedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="border border-gray-200 rounded-lg p-3 flex flex-col justify-between gap-3 hover:border-[#42403e]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/tienda/producto/${product.id}`}
                          className="shrink-0 w-14 h-14 rounded overflow-hidden bg-gray-100 block"
                        >
                          <Image
                            src={product.image}
                            alt={product.name}
                            width={56}
                            height={56}
                            className="w-14 h-14 object-cover"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/tienda/producto/${product.id}`}
                            className="text-sm font-medium text-gray-900 hover:text-[#42403e] line-clamp-2"
                          >
                            {product.name}
                          </Link>
                          <p className="text-sm font-bold text-[#42403e] mt-0.5">
                            ${product.price.toFixed(2)}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuickAdd(product)}
                        className="w-full border-[#42403e] text-[#42403e] hover:bg-[#42403e] hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Agregar al carrito
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Columna derecha: Resumen del pedido */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24 space-y-5">
              <h2 className="text-lg font-semibold text-gray-900">
                Resumen del pedido
              </h2>

              {/* Cupón de descuento */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  ¿Tienes un código promocional? (Prueba{" "}
                  <button
                    type="button"
                    onClick={() => setPromoInput("ESTOICO10")}
                    className="font-semibold text-[#42403e] underline"
                  >
                    ESTOICO10
                  </button>
                  )
                </label>
                {appliedPromo ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-sm text-emerald-800">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="h-4 w-4" />
                      {appliedPromo} ({PROMO_CODES[appliedPromo].label})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedPromo(null)}
                      aria-label="Quitar cupón"
                      className="text-emerald-700 hover:text-emerald-900"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Código de cupón"
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#42403e] focus:border-transparent"
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      className="border-[#42403e] text-[#42403e] hover:bg-[#42403e] hover:text-white px-3 h-auto"
                    >
                      Aplicar
                    </Button>
                  </form>
                )}
              </div>

              {/* Desglose */}
              <div className="space-y-2.5 text-sm border-t border-gray-100 pt-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Subtotal ({state.itemCount}{" "}
                    {state.itemCount === 1 ? "producto" : "productos"})
                  </span>
                  <span className="font-medium text-gray-900">
                    ${state.total.toFixed(2)}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Descuento ({appliedPromo})</span>
                    <span className="font-medium">
                      -${discountAmount.toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-gray-600">Envío</span>
                  <span
                    className={
                      hasFreeShipping
                        ? "font-medium text-emerald-600"
                        : "font-medium text-gray-900"
                    }
                  >
                    {hasFreeShipping ? "Gratis" : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Impuestos (16%)</span>
                  <span className="font-medium text-gray-900">
                    ${taxAmount.toFixed(2)}
                  </span>
                </div>

                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-[#42403e]">
                      ${finalTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* CTA */}
              {step === "cart" ? (
                <Button
                  type="button"
                  onClick={() => setStep("checkout")}
                  className="w-full bg-[#42403e] hover:bg-[#36312f] text-white h-12 text-base font-medium"
                >
                  <CreditCard className="h-5 w-5 mr-2" />
                  Proceder al pago
                </Button>
              ) : paymentMethod === "googlepay" ? (
                <GooglePayButton
                  totalPrice={finalTotal}
                  disabled={isSubmitting}
                  onBeforeClick={validateShippingForm}
                  onPaymentAuthorized={handleGooglePayAuthorized}
                  onError={(msg) => {
                    setCheckoutError(msg);
                    toast.error(msg);
                  }}
                />
              ) : (
                <Button
                  type="submit"
                  form="checkout-form"
                  disabled={isSubmitting}
                  className={`w-full text-white h-12 text-base font-medium ${
                    paymentMethod === "mercadopago"
                      ? "bg-[#009ee3] hover:bg-[#0087c4]"
                      : "bg-[#42403e] hover:bg-[#36312f]"
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      {paymentMethod === "mercadopago"
                        ? "Conectando con Mercado Pago..."
                        : "Procesando pedido..."}
                    </>
                  ) : paymentMethod === "mercadopago" ? (
                    <>
                      Pagar con Mercado Pago · ${finalTotal.toFixed(2)}
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5 mr-2" />
                      Confirmar pedido · ${finalTotal.toFixed(2)}
                    </>
                  )}
                </Button>
              )}

              <div className="text-center">
                <Link
                  href="/tienda"
                  className="text-sm text-[#42403e] hover:underline font-medium"
                >
                  Continuar comprando
                </Link>
              </div>

              {/* Garantías */}
              <div className="p-4 bg-stone-50 rounded-lg space-y-2 border border-gray-100">
                <div className="flex items-center text-xs text-gray-600">
                  <Truck className="h-4 w-4 mr-2 text-[#42403e] shrink-0" />
                  <span>
                    Envío gratis en pedidos desde ${FREE_SHIPPING_THRESHOLD}
                  </span>
                </div>
                <div className="flex items-center text-xs text-gray-600">
                  <ShieldCheck className="h-4 w-4 mr-2 text-[#42403e] shrink-0" />
                  <span>Compra protegida · 30 días de garantía</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CarritoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-stone-50 flex items-center justify-center">
          <div className="text-gray-500 text-sm">Cargando tu carrito...</div>
        </div>
      }
    >
      <CarritoContent />
    </Suspense>
  );
}
