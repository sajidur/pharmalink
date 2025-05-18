
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { PackageSearch, MoreHorizontal, PlusCircle, Search, Filter, AlertTriangle, Info, CheckCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DatePicker } from "@/components/ui/date-picker";
import { format, parseISO, differenceInDays, isBefore } from 'date-fns';

// Mock medication data type for inventory (updated for reorderLevel and expiryDate)
interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  supplier: string;
  lastRestocked: string;
  reorderLevel?: number;
  expiryDate?: string; // ISO string
}

const MOCK_INVENTORY: InventoryItem[] = [
  { id: 'MED001', name: 'Paracetamol 500mg', category: 'Pain Relief', stock: 150, price: 5.99, supplier: 'PharmaSupply Co.', lastRestocked: '2024-07-15', reorderLevel: 50, expiryDate: format(new Date(2025, 6, 1), 'yyyy-MM-dd') },
  { id: 'MED002', name: 'Amoxicillin 250mg', category: 'Antibiotics', stock: 75, price: 12.50, supplier: 'MediSource Inc.', lastRestocked: '2024-07-10', reorderLevel: 25, expiryDate: format(new Date(2025, 0, 1), 'yyyy-MM-dd') },
  { id: 'MED003', name: 'Vitamin C 1000mg', category: 'Vitamins', stock: 15, price: 9.99, supplier: 'NutriLife Ltd.', lastRestocked: '2024-07-20', reorderLevel: 20, expiryDate: format(new Date(2024, 8, 15), 'yyyy-MM-dd') }, // Nearing expiry, low stock
  { id: 'MED004', name: 'Ibuprofen 200mg', category: 'Pain Relief', stock: 0, price: 8.75, supplier: 'PharmaSupply Co.', lastRestocked: '2024-06-01', reorderLevel: 30, expiryDate: format(new Date(2024, 5, 1), 'yyyy-MM-dd') }, // Expired, out of stock
];

const MOCK_SUPPLIER_NAMES = ['PharmaSupply Co.', 'MediSource Inc.', 'NutriLife Ltd.', 'General Meds', 'Wellness Supplies'];

const inventoryItemSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  category: z.string().min(1, "Please select or add a category"),
  newCategoryName: z.string().optional(),
  stock: z.coerce.number().min(0, "Stock cannot be negative").default(0),
  price: z.coerce.number().positive("Price must be a positive number").default(0.01),
  supplier: z.string().min(2, "Please select a supplier"),
  reorderLevel: z.coerce.number().min(0, "Reorder level cannot be negative").optional(),
  expiryDate: z.date().optional(),
}).refine(data => {
  if (data.category === 'add_new_category' && (!data.newCategoryName || data.newCategoryName.trim().length < 2)) {
    return false;
  }
  return true;
}, {
  message: "New category name must be at least 2 characters.",
  path: ["newCategoryName"],
});

type InventoryItemFormData = z.infer<typeof inventoryItemSchema>;

const EXPIRY_WARNING_DAYS = 30; // Warn if expiring within 30 days

export default function InventoryManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY);
  const [isAddItemDialogOpen, setIsAddItemDialogOpen] = useState(false);
  
  const initialCategories = ['all', ...new Set(MOCK_INVENTORY.map(item => item.category).filter(Boolean).sort())];
  const [availableCategories, setAvailableCategories] = useState<string[]>(initialCategories);
  
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);

  const form = useForm<InventoryItemFormData>({
    resolver: zodResolver(inventoryItemSchema),
    defaultValues: {
      name: '',
      category: '',
      newCategoryName: '',
      stock: 0,
      price: 0.01,
      supplier: '',
      reorderLevel: 0,
      expiryDate: undefined,
    },
  });
  
  const watchCategory = form.watch("category");

  useEffect(() => {
    if (watchCategory === 'add_new_category') {
      setIsAddingNewCategory(true);
    } else {
      setIsAddingNewCategory(false);
      form.setValue('newCategoryName', ''); 
    }
  }, [watchCategory, form]);


  const filteredInventory = inventory.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterCategory === 'all' || item.category === filterCategory)
  );

  const handleAddItem: SubmitHandler<InventoryItemFormData> = (data) => {
    let finalItemCategory = data.category;

    if (data.category === 'add_new_category' && data.newCategoryName) {
      finalItemCategory = data.newCategoryName.trim();
      if (!availableCategories.includes(finalItemCategory)) {
        setAvailableCategories(prev => {
          const updatedCategories = Array.from(new Set([...prev, finalItemCategory]));
          const allExists = updatedCategories.includes('all');
          let sorted = updatedCategories.filter(c => c !== 'all').sort();
          return allExists ? ['all', ...sorted] : sorted;
        });
      }
    }

    const newItem: InventoryItem = {
      id: `MED${String(inventory.length + 1).padStart(3, '0')}`,
      name: data.name,
      category: finalItemCategory,
      stock: data.stock,
      price: data.price,
      supplier: data.supplier,
      lastRestocked: new Date().toISOString().split('T')[0],
      reorderLevel: data.reorderLevel,
      expiryDate: data.expiryDate ? format(data.expiryDate, 'yyyy-MM-dd') : undefined,
    };
    setInventory(prev => [...prev, newItem]);
    
    form.reset();
    setIsAddingNewCategory(false);
    setIsAddItemDialogOpen(false);
  };

  const getExpiryStatus = (expiryDateString?: string) => {
    if (!expiryDateString) return { text: 'N/A', color: 'text-muted-foreground', Icon: Info };
    const expiry = parseISO(expiryDateString);
    const today = new Date();
    const daysUntilExpiry = differenceInDays(expiry, today);

    if (isBefore(expiry, today)) return { text: `Expired on ${format(expiry, 'PP')}`, color: 'text-destructive', Icon: AlertTriangle };
    if (daysUntilExpiry <= EXPIRY_WARNING_DAYS) return { text: `Expires in ${daysUntilExpiry} days (${format(expiry, 'PP')})`, color: 'text-yellow-600', Icon: AlertTriangle };
    return { text: format(expiry, 'PP'), color: 'text-foreground', Icon: CheckCircle };
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <PackageSearch className="mr-3 h-8 w-8" /> Inventory Management
          </h1>
          <p className="text-muted-foreground">Manage medication stock, reorder levels, and expiry dates.</p>
        </div>
        <Dialog open={isAddItemDialogOpen} onOpenChange={(isOpen) => {
          setIsAddItemDialogOpen(isOpen);
          if (!isOpen) {
            form.reset();
            setIsAddingNewCategory(false);
          }
        }}>
          <DialogTrigger asChild>
            <Button className="mt-4 sm:mt-0">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Item
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Inventory Item</DialogTitle>
              <DialogDescription>
                Fill in the details below to add a new item to the inventory.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleAddItem)} className="space-y-4 mt-4 max-h-[70vh] overflow-y-auto p-1">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="grid grid-cols-4 items-start gap-x-4">
                      <FormLabel className="text-right col-span-1 pt-2">Name</FormLabel>
                      <div className="col-span-3">
                        <FormControl>
                          <Input placeholder="Medication name" {...field} />
                        </FormControl>
                        <FormMessage className="mt-1 text-xs" />
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem className="grid grid-cols-4 items-start gap-x-4">
                      <FormLabel className="text-right col-span-1 pt-2">Category</FormLabel>
                      <div className="col-span-3">
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value);
                          }}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availableCategories.filter(cat => cat !== 'all').map(cat => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                            <SelectItem value="add_new_category">Add New Category...</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage className="mt-1 text-xs" />
                      </div>
                    </FormItem>
                  )}
                />

                {isAddingNewCategory && (
                  <FormField
                    control={form.control}
                    name="newCategoryName"
                    render={({ field }) => (
                      <FormItem className="grid grid-cols-4 items-start gap-x-4">
                        <FormLabel className="text-right col-span-1 pt-2">New Category</FormLabel>
                        <div className="col-span-3">
                          <FormControl>
                            <Input placeholder="Enter new category name" {...field} />
                          </FormControl>
                          <FormMessage className="mt-1 text-xs" />
                        </div>
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="stock"
                  render={({ field }) => (
                     <FormItem className="grid grid-cols-4 items-start gap-x-4">
                      <FormLabel className="text-right col-span-1 pt-2">Stock</FormLabel>
                      <div className="col-span-3">
                        <FormControl>
                          <Input type="number" placeholder="0" {...field} />
                        </FormControl>
                        <FormMessage className="mt-1 text-xs" />
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="reorderLevel"
                  render={({ field }) => (
                     <FormItem className="grid grid-cols-4 items-start gap-x-4">
                      <FormLabel className="text-right col-span-1 pt-2">Reorder Level</FormLabel>
                      <div className="col-span-3">
                        <FormControl>
                          <Input type="number" placeholder="0" {...field} />
                        </FormControl>
                        <FormMessage className="mt-1 text-xs" />
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                     <FormItem className="grid grid-cols-4 items-start gap-x-4">
                      <FormLabel className="text-right col-span-1 pt-2">Price</FormLabel>
                      <div className="col-span-3">
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="0.00" {...field} />
                        </FormControl>
                        <FormMessage className="mt-1 text-xs" />
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="supplier"
                  render={({ field }) => (
                    <FormItem className="grid grid-cols-4 items-start gap-x-4">
                      <FormLabel className="text-right col-span-1 pt-2">Supplier</FormLabel>
                       <div className="col-span-3">
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select a supplier" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {MOCK_SUPPLIER_NAMES.map(sup => (
                              <SelectItem key={sup} value={sup}>{sup}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="mt-1 text-xs" />
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expiryDate"
                  render={({ field }) => (
                     <FormItem className="grid grid-cols-4 items-start gap-x-4">
                      <FormLabel className="text-right col-span-1 pt-2">Expiry Date</FormLabel>
                      <div className="col-span-3">
                        <FormControl>
                           <DatePicker date={field.value} onDateChange={field.onChange} />
                        </FormControl>
                        <FormMessage className="mt-1 text-xs" />
                      </div>
                    </FormItem>
                  )}
                />
                <DialogFooter className="pt-4">
                  <DialogClose asChild>
                    <Button type="button" variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Add Item</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Stock Control</CardTitle>
          <CardDescription>Monitor and manage medication inventory levels, reorder points, and expiry.</CardDescription>
          <div className="mt-4 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by medication name..."
                className="pl-8 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-muted-foreground" />
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  {availableCategories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="text-right">Reorder Lvl</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Last Restocked</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.length > 0 ? filteredInventory.map((item) => {
                const expiryStatus = getExpiryStatus(item.expiryDate);
                const isLowStock = item.reorderLevel !== undefined && item.stock < item.reorderLevel;
                let stockClass = '';
                if (item.stock === 0) stockClass = 'text-destructive';
                else if (isLowStock) stockClass = 'text-yellow-600';
                
                return (
                <TableRow key={item.id} className={`${expiryStatus.color === 'text-destructive' ? 'bg-destructive/10' : expiryStatus.color === 'text-yellow-600' ? 'bg-yellow-500/10' : ''}`}>
                  <TableCell className="font-medium">{item.id}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell><Badge variant="secondary">{item.category}</Badge></TableCell>
                  <TableCell className={`text-right font-semibold ${stockClass}`}>
                    {item.stock}
                    {isLowStock && item.stock > 0 && <Badge variant="outline" className="ml-1 border-yellow-500 text-yellow-700">Low</Badge>}
                    {item.stock === 0 && <Badge variant="destructive" className="ml-1">Out</Badge>}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">{item.reorderLevel ?? 'N/A'}</TableCell>
                  <TableCell className="text-right">${item.price.toFixed(2)}</TableCell>
                  <TableCell>{item.supplier}</TableCell>
                  <TableCell className={`${expiryStatus.color} flex items-center`}>
                    <expiryStatus.Icon className={`mr-1.5 h-4 w-4 ${expiryStatus.color === 'text-foreground' ? 'text-muted-foreground': '' }`} />
                    {expiryStatus.text}
                  </TableCell>
                  <TableCell>{item.lastRestocked}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Edit Item</DropdownMenuItem>
                        <DropdownMenuItem>Adjust Stock</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">Delete Item</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )}) : (
                 <TableRow>
                  <TableCell colSpan={10} className="h-24 text-center">
                    No inventory items found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

