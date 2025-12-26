
export type Role = 'ADMIN' | 'USER';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  isPromo?: boolean;
  category: string;
  stock: number;
  sku: string;
  imageUrl?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Transaction {
  id: string;
  items: CartItem[];
  total: number;
  timestamp: number;
  paymentMethod: 'CASH' | 'DEBIT' | 'QRIS';
}

export type View = 'DASHBOARD' | 'POS' | 'INVENTORY' | 'HISTORY' | 'AI_INSIGHTS';
