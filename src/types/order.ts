export interface CartItem {
  id: string;
  productId?: string;
  gameId?: string;
  name: string;
  price: number;
  quantity: number;
  type: 'product' | 'game';
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled' | 'returned';
  created_at: Date;
  staffId: string;
  staffName: string;
}

export interface Return {
  id: string;
  orderId: string;
  items: CartItem[];
  refundType: 'percentage' | 'fixed';
  refundValue: number;
  refundAmount: number;
  reason: string;
  status: 'pending' | 'approved' | 'completed';
  createdAt: Date;
  processedBy?: string;
}