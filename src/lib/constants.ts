
import type { Medication, Order, CompletedSaleData } from '@/types';
import { addMonths, formatISO, subDays } from 'date-fns';

const baseToday = new Date(); // Use a fixed base date for all calculations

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
    reorderLevel: 50,
    expiryDate: formatISO(addMonths(new Date(baseToday), 12)), 
    supplier: 'PharmaSupply Co.',
    lastRestocked: formatISO(subDays(new Date(baseToday), 10)),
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
    reorderLevel: 25,
    expiryDate: formatISO(addMonths(new Date(baseToday), 6)), 
    supplier: 'MediSource Inc.',
    lastRestocked: formatISO(subDays(new Date(baseToday), 5)),
  },
  {
    id: 'med3',
    name: 'Ibuprofen 200mg Liquid',
    price: 8.75,
    description: 'Anti-inflammatory drug for pain, fever, and swelling. Suitable for children.',
    stock: 10, 
    imageUrl: 'https://placehold.co/300x200.png',
    category: 'Pain Relief',
    dosageForm: 'Liquid',
    manufacturer: 'HealthWell',
    unit: '100ml bottle',
    dataAiHint: 'syrup bottle',
    reorderLevel: 20,
    expiryDate: formatISO(addMonths(new Date(baseToday), 2)), 
    supplier: 'PharmaSupply Co.',
    lastRestocked: formatISO(subDays(new Date(baseToday), 20)),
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
    reorderLevel: 70,
    expiryDate: formatISO(addMonths(new Date(baseToday), -1)), 
    supplier: 'NutriLife Ltd.',
    lastRestocked: formatISO(subDays(new Date(baseToday), 1)),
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
    reorderLevel: 40,
    expiryDate: formatISO(addMonths(new Date(baseToday), 24)), 
    supplier: 'MediSource Inc.',
    lastRestocked: formatISO(subDays(new Date(baseToday), 30)),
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
    orderDate: subDays(new Date(baseToday), 2).toISOString(),
    shippingAddress: '123 Rabbit Hole Lane, Wonderland',
  },
  {
    id: 'ORD002',
    customerName: 'Bob The Builder',
    items: [{ ...MOCK_MEDICATIONS[1], quantity: 1 }],
    totalAmount: MOCK_MEDICATIONS[1].price,
    status: 'Processing',
    orderDate: subDays(new Date(baseToday), 1).toISOString(),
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
    orderDate: new Date(baseToday).toISOString(),
    shippingAddress: '789 Kite Avenue, Peanuts Town',
  },
];

export let MOCK_COMPLETED_SALES: CompletedSaleData[] = [];

export const MOCK_SUPPLIER_NAMES = ['PharmaSupply Co.', 'MediSource Inc.', 'NutriLife Ltd.', 'General Meds', 'Wellness Supplies'];
    
