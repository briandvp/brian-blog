"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/cart-context";
import { getProductById, FREE_SHIPPING_THRESHOLD } from "@/lib/products";
import { toast } from "sonner";
import {
  ShoppingCart,
  Star,
  Heart,
  ArrowLeft,
  Truck,
  Shield,
  RotateCcw,
  Share2,
  Minus,
  Plus,
  Check,
} from "lucide-react";

export default function ProductDetail() {
  const params = useParams();
  const router = useRouter();
  const { addItem, isInCart, getItemQuantity } = useCart();
  const productId = parseInt(params.id as string, 10);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isInWishlist, setIsInWishlist] = useState(false);

  const product = getProductById(productId);

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Producto no encontrado
          </h1>
          <Button
            onClick={() => router.push("/tienda")}
            className="bg-[#42403e] hover:bg-[#36312f] text-white"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a la tienda
          </Button>
        </div>
      </div>
    );
  }

  const currentCartQuantity = getItemQuantity(product.id);

  const handleAddToCart = () => {
    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0],
        category: product.category,
      },
      { quantity, openDrawer: false }
    );

    toast.success(
      `Se agregaron ${quantity} unidad(es) de "${product.name}" al carrito`
    );
    router.push("/carrito");
  };

  const handleBuyNow = () => {
    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0],
        category: product.category,
      },
      { quantity, openDrawer: false }
    );
    router.push("/carrito?checkout=true");
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: product.name,
          text: product.description,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Enlace copiado al portapapeles");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm">
            <button
              type="button"
              onClick={() => router.push("/tienda")}
              className="text-gray-500 hover:text-[#42403e] transition-colors"
            >
              Tienda
            </button>
            <span className="text-gray-400">/</span>
            <span className="text-gray-500">{product.category}</span>
            <span className="text-gray-400">/</span>
            <span className="text-gray-900 font-medium">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-white rounded-lg overflow-hidden shadow-lg">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square bg-white rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === index
                        ? "border-[#42403e]"
                        : "border-gray-200"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-[#42403e] bg-gray-100 px-3 py-1 rounded-full">
                  {product.category}
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsInWishlist(!isInWishlist)}
                    aria-label="Agregar a favoritos"
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <Heart
                      className={`h-5 w-5 ${
                        isInWishlist
                          ? "fill-red-500 text-red-500"
                          : "text-gray-400"
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Compartir producto"
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <Share2 className="h-5 w-5 text-gray-400" />
                  </button>
                </div>
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {product.name}
              </h1>

              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < Math.floor(product.rating)
                          ? "text-yellow-400 fill-current"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {product.rating} ({product.reviews} reseñas)
                  </span>
                </div>
              </div>

              <p className="text-gray-600 text-lg leading-relaxed mb-6">
                {product.description}
              </p>
            </div>

            {/* Price */}
            <div className="flex items-center space-x-4">
              <span className="text-3xl font-bold text-[#42403e]">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-xl text-gray-400 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
              {product.originalPrice && (
                <span className="bg-red-100 text-red-800 px-2 py-1 text-sm font-medium rounded">
                  {Math.round((1 - product.price / product.originalPrice) * 100)}
                  % OFF
                </span>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center space-x-2">
              {product.inStock ? (
                <>
                  <Check className="h-5 w-5 text-green-500" />
                  <span className="text-green-600 font-medium">
                    En stock ({product.stock} disponibles)
                  </span>
                </>
              ) : (
                <>
                  <span className="h-5 w-5 bg-red-500 rounded-full"></span>
                  <span className="text-red-600 font-medium">Agotado</span>
                </>
              )}
            </div>

            {/* Indicador si ya está en el carrito */}
            {isInCart(product.id) && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 flex items-center justify-between text-sm">
                <span className="text-emerald-800 font-medium">
                  Ya tienes {currentCartQuantity} unidad(es) en tu carrito
                </span>
                <Link
                  href="/carrito"
                  className="text-[#42403e] font-semibold underline hover:text-[#2b2927]"
                >
                  Ver carrito
                </Link>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">
                Cantidad:
              </span>
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 hover:bg-gray-100 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-4 py-2 border-x border-gray-300 min-w-[60px] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity(Math.min(product.stock, quantity + 1))
                  }
                  className="p-2 hover:bg-gray-100 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Add to Cart */}
            <div className="space-y-3">
              <Button
                type="button"
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="w-full bg-[#42403e] hover:bg-[#36312f] text-white py-3 h-12 text-base"
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                {product.inStock ? "Agregar al carrito" : "Agotado"}
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={!product.inStock}
                onClick={handleBuyNow}
                className="w-full border-[#42403e] text-[#42403e] hover:bg-[#42403e] hover:text-white h-11"
              >
                Comprar ahora
              </Button>
            </div>

            {/* Features */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Características destacadas
              </h3>
              <ul className="space-y-2">
                {product.features.map((feature, index) => (
                  <li
                    key={index}
                    className="flex items-center text-sm text-gray-600"
                  >
                    <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Description */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Descripción detallada
              </h2>
              <div
                className="prose prose-lg max-w-none text-gray-600"
                dangerouslySetInnerHTML={{ __html: product.longDescription }}
              />
            </div>
          </div>

          {/* Specifications */}
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Especificaciones
            </h2>
            <dl className="space-y-4">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between py-2 border-b border-gray-100"
                >
                  <dt className="font-medium text-gray-700">{key}</dt>
                  <dd className="text-gray-600">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Shipping Info */}
        <div className="mt-16 bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Información de envío
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start space-x-4">
              <div className="bg-[#42403e] rounded-full p-3">
                <Truck className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  Envío gratuito
                </h3>
                <p className="text-gray-600 text-sm">
                  Envío gratuito en pedidos superiores a $
                  {FREE_SHIPPING_THRESHOLD}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-[#42403e] rounded-full p-3">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Garantía</h3>
                <p className="text-gray-600 text-sm">
                  30 días de garantía de satisfacción
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-[#42403e] rounded-full p-3">
                <RotateCcw className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  Devoluciones
                </h3>
                <p className="text-gray-600 text-sm">
                  Devoluciones gratuitas en 14 días
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
