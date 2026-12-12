export interface ProductVariant {
  name: string;
  price: number;
  original_price: number;
  stock: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  description: string;
  short_description: string;
  price: number;
  original_price: number;
  stock: number;
  rating: number;
  review_count: number;
  badge: string;
  featured: number;
  is_new_arrival: number;
  is_bestseller: number;
  images: string[];
  variants: ProductVariant[];
  specs: Record<string, string>;
  features: string[];
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  sort_order: number;
  product_count?: number;
}

export interface Review {
  id: number;
  product_id: number;
  product_name?: string;
  user_id: number | null;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  verified: number;
  status: string;
  created_at: string;
}

export interface Coupon {
  id: number;
  code: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  min_order: number;
  max_discount: number;
  active: number;
  expires_at: string | null;
  usage_count: number;
}

export interface OrderItem {
  product_id: number;
  name: string;
  slug: string;
  image: string;
  variant: string;
  price: number;
  quantity: number;
}

export interface ShippingAddress {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: ShippingAddress;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon_code: string | null;
  payment_method: string;
  payment_status: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  status: string;
  tracking_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  cta_text: string;
  cta_link: string;
  image: string;
  badge: string;
  active: number;
  sort_order: number;
}

export interface UserSession {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
}
