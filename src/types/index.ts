export interface Medication {
  id: string;
  name: string;
  price: number;
  description: string;
  stock: number;
  imageUrl: string;
  category?: string; // e.g., 'Pain Relief', 'Antibiotics'
  dosageForm?: string; // e.g., 'Tablet', 'Syrup', 'Capsule'
  manufacturer?: string;
  dataAiHint?: string;
}

export interface CartItem extends Medication {
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string; // Simplified for now
  items: CartItem[];
  totalAmount: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  orderDate: string; // ISO string
  shippingAddress?: string; // Simplified
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Customer' | 'Staff' | 'Admin';
}
