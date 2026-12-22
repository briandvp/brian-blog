"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/cart-context";
import { useAuth } from "@/contexts/auth-context";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/products";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Truck,
  ArrowRight,
  CheckCircle2,
  ShoppingBag,
} from "lucide-react";

export function CartDrawer() {
  const {
    state,
    isCartOpen,
    setCartOpen,
    closeCart,
    lastAddedItem,
    removeItem,
    updateQuantity,
    shippingCost,
    taxAmount,
    grandTotal,
    amountForFreeShipping,
    hasFreeShipping,
  } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const canAccessStore = user?.role === "ADMIN" || user?.role === "AUTHOR";

  if (!canAccessStore) {
    return null;
  }

  const progressPercentage = Math.min(
    100,
    (state.total / FREE_SHIPPING_THRESHOLD) * 100
  );

  const handleGoToCart = () => {
    closeCart();
    router.push("/carrito");
  };

  const handleGoToCheckout = () => {
    closeCart();
    router.push("/carrito?checkout=true");
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md p-0 flex flex-col bg-white text-gray-900 border-l border-gray-200 [&>button]:text-white [&>button]:top-5 [&>button]:right-5 [&>button]:p-1.5 [&>button]:rounded-md [&>button]:hover:bg-white/10 [&>button]:opacity-90 [&>button]:hover:opacity-100 [&>button]:focus:outline-none [&>button]:focus:ring-0 [&>button]:focus-visible:ring-2 [&>button]:focus-visible:ring-[#D4AF37]"
      >
        {/* Header */}
        <SheetHeader className="px-6 py-5 bg-[#42403e] text-white border-b border-gray-700 text-left space-y-1">
          <div className="flex items-center gap-2.5 pr-6">
            <ShoppingCart className="h-5 w-5 text-[#D4AF37]" />
            <SheetTitle className="text-white text-lg font-semibold">
              Tu Carrito ({state.itemCount})
            </SheetTitle>
          </div>
          <SheetDescription className="text-gray-300 text-xs">
            Revisa tus productos o continúa hacia el pago
          </SheetDescription>
        </SheetHeader>

        {/* Confirmación del último producto agregado */}
        {lastAddedItem && state.items.length > 0 && (
          <div className="px-6 py-3 bg-emerald-50 border-b border-emerald-200 flex items-center gap-2.5 text-emerald-800 text-sm">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <p className="truncate">
              <span className="font-medium">{lastAddedItem.name}</span> agregado
              al carrito
            </p>
          </div>
        )}

        {/* Barra de envío gratis */}
        {state.items.length > 0 && (
          <div className="px-6 py-3 bg-stone-50 border-b border-gray-200">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-2">
              <Truck className="h-4 w-4 text-[#42403e] shrink-0" />
              {hasFreeShipping ? (
                <span className="text-emerald-700">
                  ¡Felicidades! Tienes envío gratis en este pedido
                </span>
              ) : (
                <span>
                  Te faltan{" "}
                  <strong className="text-[#42403e]">
                    ${amountForFreeShipping.toFixed(2)}
                  </strong>{" "}
                  para obtener envío gratis
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  hasFreeShipping ? "bg-emerald-500" : "bg-[#D4AF37]"
                }`}
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Contenido */}
        {state.items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mb-4">
              <ShoppingBag className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Tu carrito está vacío
            </h3>
            <p className="text-sm text-gray-500 mb-6 max-w-xs">
              Explora nuestra tienda estoica y agrega productos para comenzar tu
              pedido.
            </p>
            <Button
              onClick={() => {
                closeCart();
                router.push("/tienda");
              }}
              className="bg-[#42403e] hover:bg-[#36312f] text-white"
            >
              Explorar tienda
            </Button>
          </div>
        ) : (
          <>
            {/* Lista de items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-gray-100">
              {state.items.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 flex gap-4">
                  {/* Imagen */}
                  <Link
                    href={`/tienda/producto/${item.id}`}
                    onClick={closeCart}
                    className="shrink-0 block rounded-lg overflow-hidden border border-gray-200 bg-gray-100 w-20 h-20"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="w-20 h-20 object-cover hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-20 h-20 flex items-center justify-center">
                        <ShoppingCart className="h-6 w-6 text-gray-400" />
                      </div>
                    )}
                  </Link>

                  {/* Info + controles */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/tienda/producto/${item.id}`}
                          onClick={closeCart}
                          className="text-sm font-semibold text-gray-900 hover:text-[#42403e] line-clamp-2 transition-colors"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Eliminar ${item.name}`}
                          className="text-gray-400 hover:text-red-600 transition-colors p-1 -mr-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {item.category && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          {item.category}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Selector cantidad */}
                      <div className="inline-flex items-center border border-gray-300 rounded-md">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          aria-label="Disminuir cantidad"
                          className="p-1.5 hover:bg-gray-100 transition-colors text-gray-700"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-sm font-medium min-w-[32px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          aria-label="Aumentar cantidad"
                          className="p-1.5 hover:bg-gray-100 transition-colors text-gray-700"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Subtotal línea */}
                      <div className="text-right">
                        <p className="text-sm font-bold text-[#42403e]">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-[11px] text-gray-400">
                            ${item.price.toFixed(2)} c/u
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer con resumen y acciones */}
            <div className="border-t border-gray-200 bg-stone-50 px-6 py-5 space-y-4 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-gray-900">
                    ${state.total.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Envío</span>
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
                <div className="flex justify-between text-gray-600">
                  <span>Impuestos estimados (16%)</span>
                  <span className="font-medium text-gray-900">
                    ${taxAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-gray-900 pt-2.5 border-t border-gray-200">
                  <span>Total</span>
                  <span className="text-[#42403e]">
                    ${grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <Button
                  onClick={handleGoToCart}
                  className="w-full bg-[#42403e] hover:bg-[#36312f] text-white h-11 font-medium shadow-sm"
                >
                  Ir al carrito de compra
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    variant="outline"
                    onClick={handleGoToCheckout}
                    className="border-[#42403e] text-[#42403e] hover:bg-[#42403e] hover:text-white h-10"
                  >
                    Pagar ahora
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={closeCart}
                    className="text-gray-600 hover:text-gray-900 hover:bg-gray-200/70 h-10"
                  >
                    Seguir comprando
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
