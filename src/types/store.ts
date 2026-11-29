export type Category = 'Todas' | 'Hogar' | 'Tecnología' | 'Accesorios' | 'Variedades';

export type ProductCategory = Exclude<Category, 'Todas'>;

export type PriceRangeKey = 'all' | 'under-25' | '25-55' | 'over-55';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export type SvgArtworkKey =
  | 'termo'
  | 'reloj'
  | 'difusor'
  | 'tarjetero'
  | 'libretas'
  | 'generico';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  price: number;
  originalPrice?: number;
  isDailyDeal?: boolean;
  description: string;
  specs: string[];
  imageSrc?: string;
  svgArtwork?: SvgArtworkKey;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderReceipt {
  orderNumber: string;
  customerName: string;
  email: string;
  address: string;
  paymentMethod: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  createdAt: string;
}

export interface PaymentMethodConfig {
  id: string;
  label: string;
  enabled: boolean;
}

export interface StoreConfig {
  contact: {
    phonePrimary: string;
    phoneWhatsapp: string;
    email: string;
    address: string;
    hours: string;
  };
  payment: {
    methods: PaymentMethodConfig[];
    bankAccountInfo: string;
    freeShippingThreshold: number;
    standardShippingCost: number;
  };
}
