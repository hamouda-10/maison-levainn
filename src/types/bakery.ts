export type ProductCategory = 'all' | 'viennoiserie' | 'sourdough' | 'pastries' | 'coffee_boxes';

export interface ProductVariant {
  id: string;
  label: string;
  pieces: number;
  priceEgp: number;
  note?: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  priceEgp: number;
  weight: string;
  bakeNote: string;
  description: string;
  ingredients: string;
  image: string;
  featuredInMenu?: boolean;
  menuColumn?: 'left' | 'right';
  bestseller?: boolean;
  variants: ProductVariant[];
}

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  unitPriceEgp: number;
  quantity: number;
  image: string;
}

export type PaymentMethodId = 'vodafone_cash' | 'instapay' | 'fawry' | 'card' | 'cod';

export interface PaymentMethod {
  id: PaymentMethodId;
  name: string;
  shortDesc: string;
  feeEgp: number;
  badgeText: string;
}

export interface GovernorateOption {
  id: string;
  name: string;
  shippingEgp: number;
  etaText: string;
}

export interface ShippingDetails {
  fullName: string;
  phone: string;
  governorateId: string;
  district: string;
  address: string;
  deliverySlot: string;
  notes: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  subtotalEgp: number;
  discountEgp: number;
  shippingEgp: number;
  totalEgp: number;
  paymentMethod: PaymentMethodId;
  paymentLabel: string;
  paymentReference?: string;
  shipping: ShippingDetails;
  status: 'confirmed' | 'baking' | 'out_for_delivery';
}
