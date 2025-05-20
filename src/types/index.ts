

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
  supplier?: string; // Added for inventory item
  lastRestocked?: string; // Added for inventory item
}

export interface CartItem extends Medication {
  quantity: number;
}

// Moved from pos/invoice-dialog.tsx
export interface POSCartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  stock: number; // stock available at time of adding to cart, not current global stock
  imageUrl: string;
  unit?: string;
  dataAiHint?: string;
  // Add other relevant Medication fields if needed for invoice display
  category?: string;
  dosageForm?: string;
  manufacturer?: string;
}

// Moved from pos/page.tsx
export interface CompletedSaleData {
  cart: POSCartItem[];
  customerName?: string;
  subtotal: number;
  discountApplied: number; // Percentage
  discountAmount: number;
  taxableAmount: number;
  tax: number;
  total: number;
  orderId: string;
  saleDate: string; // ISO string for when the sale was completed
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
    
