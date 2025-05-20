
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
  unit?: string; // e.g., 'tablets', 'ml', 'bottle'
  dataAiHint?: string;
  reorderLevel?: number;
  expiryDate?: string; // ISO string for date
}

export interface CartItem extends Medication {
  quantity: number;
}

// POSCartItem can be the same as CartItem if no specific differences are needed for POS context
// If POSCartItem has specific fields, define it here. For now, assuming it's like CartItem.
// export interface POSCartItem extends CartItem {}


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

export interface ChatMessage {
  id: string;
  sender: 'user' | 'owner' | 'system'; // 'user' for customer, 'owner' for shop admin
  text: string;
  timestamp: string; // ISO string
  userId?: string; // To identify the customer
  userName?: string;
}

export interface ChatConversation {
  id: string;
  customerId: string;
  customerName: string;
  lastMessageSnippet: string;
  lastMessageTimestamp: string;
  unreadMessages: number;
  avatarUrl?: string; // Optional: for customer avatar
}
    