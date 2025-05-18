
import type { Medication, Order } from '@/types';

export const MOCK_MEDICATIONS: Medication[] = [
  {
    id: 'med1',
    name: 'Paracetamol 500mg Tablets',
    price: 5.99,
    description: 'Effective relief from pain and fever. Suitable for adults and children over 12 years.',
    stock: 150,
    imageUrl: 'https://placehold.co/300x200.png',
    category: 'Pain Relief',
    dosageForm: 'Tablets',
    manufacturer: 'Generic Pharma',
    unit: 'box of 24',
    dataAiHint: 'pills medicine',
  },
  {
    id: 'med2',
    name: 'Amoxicillin 250mg Capsules',
    price: 12.50,
    description: 'Broad-spectrum antibiotic for bacterial infections. Prescription required.',
    stock: 75,
    imageUrl: 'https://placehold.co/300x200.png',
    category: 'Antibiotics',
    dosageForm: 'Capsules',
    manufacturer: 'MediCore',
    unit: 'bottle of 30',
    dataAiHint: 'capsules antibiotic',
  },
  {
    id: 'med3',
    name: 'Ibuprofen 200mg Liquid',
    price: 8.75,
    description: 'Anti-inflammatory drug for pain, fever, and swelling. Suitable for children.',
    stock: 90,
    imageUrl: 'https://placehold.co/300x200.png',
    category: 'Pain Relief',
    dosageForm: 'Liquid',
    manufacturer: 'HealthWell',
    unit: '100ml bottle',
    dataAiHint: 'syrup bottle',
  },
  {
    id: 'med4',
    name: 'Vitamin C 1000mg Effervescent',
    price: 9.99,
    description: 'Boosts immunity and provides antioxidant support. Dissolves in water.',
    stock: 200,
    imageUrl: 'https://placehold.co/300x200.png',
    category: 'Vitamins & Supplements',
    dosageForm: 'Effervescent Tablets',
    manufacturer: 'NutriLife',
    unit: 'tube of 20',
    dataAiHint: 'vitamin tablets',
  },
  {
    id: 'med5',
    name: 'Loratadine 10mg Tablets',
    price: 7.20,
    description: 'Non-drowsy antihistamine for allergy relief. Hay fever, hives, etc.',
    stock: 120,
    imageUrl: 'https://placehold.co/300x200.png',
    category: 'Allergy Relief',
    dosageForm: 'Tablets',
    manufacturer: 'AllerFree',
    unit: 'pack of 10',
    dataAiHint: 'allergy pills',
  },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ORD001',
    customerName: 'Alice Wonderland',
    items: [
      { ...MOCK_MEDICATIONS[0], quantity: 2 },
      { ...MOCK_MEDICATIONS[2], quantity: 1 },
    ],
    totalAmount: (MOCK_MEDICATIONS[0].price * 2) + MOCK_MEDICATIONS[2].price,
    status: 'Pending',
    orderDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    shippingAddress: '123 Rabbit Hole Lane, Wonderland',
  },
  {
    id: 'ORD002',
    customerName: 'Bob The Builder',
    items: [{ ...MOCK_MEDICATIONS[1], quantity: 1 }],
    totalAmount: MOCK_MEDICATIONS[1].price,
    status: 'Processing',
    orderDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    shippingAddress: '456 Tool Street, Builderville',
  },
  {
    id: 'ORD003',
    customerName: 'Charlie Brown',
    items: [
      { ...MOCK_MEDICATIONS[3], quantity: 3 },
      { ...MOCK_MEDICATIONS[4], quantity: 1 },
    ],
    totalAmount: (MOCK_MEDICATIONS[3].price * 3) + MOCK_MEDICATIONS[4].price,
    status: 'Shipped',
    orderDate: new Date().toISOString(),
    shippingAddress: '789 Kite Avenue, Peanuts Town',
  },
];

    