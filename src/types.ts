export type ProductCategory =
  | 'Viennoiseries'
  | 'Brioches & Pains au lait'
  | 'Pains gourmands'
  | 'Spécialités';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory | string;
  description: string;
  priceAr: number;
  imageUrl: string;
  isActive: boolean;
  isSpecialty: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'nouvelle' | 'en_preparation' | 'livree' | 'annulee';

export interface OrderItem {
  id?: number;
  orderId?: string;
  productId: string;
  productName: string;
  unitPriceAr: number;
  quantity: number;
  lineTotalAr: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
  totalAr: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface BakerySettings {
  name: string;
  slogan: string;
  location: string;
  phoneDisplay: string;
  whatsappNumber: string;
  hoursWeekday: string;
  hoursSunday: string;
  aboutTitle: string;
  aboutText: string;
  craftNote: string;
}

export interface CustomerOrderForm {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
}
