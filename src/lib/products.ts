export interface StoreProduct {
  id: number;
  name: string;
  description: string;
  longDescription: string;
  price: number;
  originalPrice: number | null;
  image: string;
  images: string[];
  category: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  stock: number;
  featured: boolean;
  features: string[];
  specifications: Record<string, string>;
}

export const FREE_SHIPPING_THRESHOLD = 50;
export const STANDARD_SHIPPING_COST = 5.99;
export const TAX_RATE = 0.16;

export const PROMO_CODES: Record<
  string,
  { discountRate: number; label: string }
> = {
  ESTOICO10: { discountRate: 0.1, label: "10% de descuento estoico" },
  AMORFATI: { discountRate: 0.15, label: "15% de descuento Amor Fati" },
};

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 1,
    name: "Meditaciones de Marco Aurelio",
    description:
      "Edición especial con comentarios y reflexiones modernas sobre la obra maestra del emperador filósofo.",
    longDescription: `
      <p>Las <em>Meditaciones</em> de Marco Aurelio representan uno de los textos más importantes de la filosofía estoica. Escritas durante las campañas militares del emperador, estas reflexiones personales ofrecen una guía práctica para vivir con virtud y sabiduría.</p>
      
      <p>Esta edición especial incluye:</p>
      <ul>
        <li>Traducción moderna y accesible</li>
        <li>Comentarios explicativos de expertos en estoicismo</li>
        <li>Reflexiones sobre la aplicación práctica en la vida moderna</li>
        <li>Biografía detallada de Marco Aurelio</li>
        <li>Glosario de términos filosóficos</li>
      </ul>
      
      <p>Perfecto para estudiantes de filosofía, practicantes del estoicismo y cualquier persona interesada en el crecimiento personal y la sabiduría antigua.</p>
    `,
    price: 25.99,
    originalPrice: 32.99,
    image:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=500&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&h=800&fit=crop",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop",
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=800&fit=crop",
    ],
    category: "Libros",
    rating: 4.8,
    reviews: 124,
    inStock: true,
    stock: 15,
    featured: true,
    features: [
      "Edición de lujo con tapa dura",
      "Papel de alta calidad",
      "Tipografía legible y elegante",
      "Incluye marcador de página",
      "Tamaño perfecto para lectura",
    ],
    specifications: {
      Páginas: "320",
      Editorial: "Sabiduría Antigua",
      Idioma: "Español",
      Formato: "Tapa dura",
      Dimensiones: "15 x 23 cm",
      Peso: "450g",
    },
  },
  {
    id: 2,
    name: "Taza Estoica Premium",
    description:
      "Taza de cerámica con citas inspiradoras de los filósofos estoicos para acompañar tu reflexión diaria.",
    longDescription: `
      <p>Esta taza premium está diseñada para acompañarte en tus momentos de reflexión matutina. Cada sorbo te recordará los principios fundamentales del estoicismo.</p>
      
      <p>Características especiales:</p>
      <ul>
        <li>Cerámica de alta calidad, libre de plomo</li>
        <li>Capacidad de 350ml</li>
        <li>Diseño ergonómico para un agarre cómodo</li>
        <li>Lavable en lavavajillas</li>
        <li>Resistente a microondas</li>
      </ul>
      
      <p>Ideal para el café matutino, té de la tarde o cualquier bebida caliente que prefieras mientras reflexionas sobre la sabiduría estoica.</p>
    `,
    price: 18.5,
    originalPrice: null,
    image:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&h=500&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&h=800&fit=crop",
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=800&fit=crop",
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&h=800&fit=crop",
    ],
    category: "Accesorios",
    rating: 4.6,
    reviews: 89,
    inStock: true,
    stock: 8,
    featured: false,
    features: [
      "Cerámica premium",
      "Diseño ergonómico",
      "Lavable en lavavajillas",
      "Resistente a microondas",
      "Citas estoicas grabadas",
    ],
    specifications: {
      Material: "Cerámica",
      Capacidad: "350ml",
      Altura: "10cm",
      Diámetro: "8cm",
      Peso: "280g",
      Origen: "Hecho a mano en España",
    },
  },
  {
    id: 3,
    name: "Camiseta 'Amor Fati'",
    description:
      "Camiseta de algodón orgánico con el principio estoico del amor al destino.",
    longDescription: `
      <p>Lleva contigo el principio estoico de <em>Amor Fati</em> —el amor al destino— con esta camiseta minimalista confeccionada en 100% algodón orgánico peinado.</p>
      
      <p>Detalles destacados:</p>
      <ul>
        <li>Algodón orgánico certificado de 180 g/m²</li>
        <li>Estampado serigráfico duradero en tono dorado sobrio</li>
        <li>Corte unisex cómodo y respirable</li>
        <li>Costuras reforzadas en cuello y hombros</li>
      </ul>
      
      <p>Una prenda sobria y elegante pensada para quienes practican la serenidad y la disciplina en el día a día.</p>
    `,
    price: 22.0,
    originalPrice: 28.0,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=500&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=800&fit=crop",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&h=800&fit=crop",
    ],
    category: "Ropa",
    rating: 4.7,
    reviews: 67,
    inStock: true,
    stock: 20,
    featured: true,
    features: [
      "100% algodón orgánico",
      "Estampado minimalista de alta durabilidad",
      "Corte unisex confortable",
      "Pre-lavada para evitar encogimiento",
    ],
    specifications: {
      Material: "100% Algodón orgánico",
      Gramaje: "180 g/m²",
      Corte: "Unisex Regular",
      Cuidado: "Lavado en frío",
      Color: "Negro / Piedra",
    },
  },
];

export function getProductById(id: number): StoreProduct | undefined {
  return STORE_PRODUCTS.find((product) => product.id === id);
}
