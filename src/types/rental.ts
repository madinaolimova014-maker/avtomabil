export type UserRole = 'admin' | 'user';

export type CarCategory = 'Biznes' | 'Sport' | 'Krossover' | 'Yo‘ltanlamas' | 'Elektromobil';

export type OrderStatus = 'Kutilmoqda' | 'Tasdiqlangan' | 'Topshirilgan' | 'Bekor qilingan';

export interface CarColor {
  id: string;
  name: string;
  hex: string;
}

export interface CarTrim {
  id: string;
  name: string;
  dailyExtra: number;
  summary: string;
}

export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  category: CarCategory;
  pricePerDay: number;
  transmission: 'Avtomat' | 'Mexanika' | 'Robot';
  fuel: 'Benzin' | 'Elektr' | 'Gibrid' | 'Dizel';
  seats: number;
  power: string;
  image: string;
  description: string;
  available: boolean;
  colors: CarColor[];
  trims: CarTrim[];
}

export interface ExtraService {
  id: string;
  name: string;
  pricePerDay: number;
  description: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  createdAt: string;
}

export interface CartItem {
  id: string;
  carId: string;
  brand: string;
  model: string;
  image: string;
  color: CarColor;
  trim: CarTrim;
  days: number;
  pickupDate: string;
  extraIds: string[];
  basePricePerDay: number;
  extrasPricePerDay: number;
  totalPrice: number;
}

export interface OrderItemSummary {
  carId: string;
  brand: string;
  model: string;
  image: string;
  colorName: string;
  colorHex: string;
  trimName: string;
  days: number;
  pickupDate: string;
  returnDate: string;
  extras: string[];
  subtotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  paymentMethod: 'Naqd pul' | 'Plastik karta';
  items: OrderItemSummary[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
}
