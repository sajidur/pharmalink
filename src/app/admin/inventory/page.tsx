
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { PackageSearch, MoreHorizontal, PlusCircle, Search, Filter } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Mock medication data type for inventory
interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  supplier: string;
  lastRestocked: string;
}

const MOCK_INVENTORY: InventoryItem[] = [
  { id: 'MED001', name: 'Paracetamol 500mg', category: 'Pain Relief', stock: 150, price: 5.99, supplier: 'PharmaSupply Co.', lastRestocked: '2024-07-15' },
  { id: 'MED002', name: 'Amoxicillin 250mg', category: 'Antibiotics', stock: 75, price: 12.50, supplier: 'MediSource Inc.', lastRestocked: '2024-07-10' },
  { id: 'MED003', name: 'Vitamin C 1000mg', category: 'Vitamins', stock: 200, price: 9.99, supplier: 'NutriLife Ltd.', lastRestocked: '2024-07-20' },
  { id: 'MED004', name: 'Ibuprofen 200mg', category: 'Pain Relief', stock: 0, price: 8.75, supplier: 'PharmaSupply Co.', lastRestocked: '2024-06-01' },
];

const inventoryItemSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  category: z.string().min(2, "Category must be at least 2 characters"),
  stock: z.coerce.number().min(0, "Stock cannot be negative"),
  price: z.coerce.number().positive("Price must be a positive number"),
  supplier: z.string().min(2, "Supplier name must be at least 2 characters"),
});

type InventoryItemFormData = z.infer<typeof inventoryItemSchema>;

export default function InventoryManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY);
  const [isAddItemDialogOpen, setIsAddItemDialogOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<InventoryItemFormData>({
    resolver: zodResolver(inventoryItemSchema),
  });

  const categories = ['all', ...new Set(inventory.map(item => item.category))];

  const filteredInventory = inventory.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterCategory === 'all' || item.category === filterCategory)
  );

  const handleAddItem: SubmitHandler<InventoryItemFormData> = (data) => {
    const newItem: InventoryItem = {
      id: `MED${String(inventory.length + 1).padStart(3, '0')}`,
      name: data.name,
      category: data.category,
      stock: data.stock,
      price: data.price,
      supplier: data.supplier,
      lastRestocked: new Date().toISOString().split('T')[0], // Current date
    };
    setInventory(prev => [...prev, newItem]);
    reset();
    setIsAddItemDialogOpen(false);
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <PackageSearch className="mr-3 h-8 w-8" /> Inventory Management
          </h1>
          <p className="text-muted-foreground">Manage medication stock and inventory levels.</p>
        </div>
        <Dialog open={isAddItemDialogOpen} onOpenChange={setIsAddItemDialogOpen}>
          <DialogTrigger asChild>
            <Button className="mt-4 sm:mt-0">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Item
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle>Add New Inventory Item</DialogTitle>
              <DialogDescription>
                Fill in the details below to add a new item to the inventory.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(handleAddItem)}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="itemName" className="text-right">Name</Label>
                  <Input id="itemName" {...register("name")} className="col-span-3" />
                  {errors.name && <p className="col-span-4 text-destructive text-xs text-right">{errors.name.message}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="itemCategory" className="text-right">Category</Label>
                  <Input id="itemCategory" {...register("category")} className="col-span-3" />
                  {errors.category && <p className="col-span-4 text-destructive text-xs text-right">{errors.category.message}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="itemStock" className="text-right">Stock</Label>
                  <Input id="itemStock" type="number" {...register("stock")} className="col-span-3" />
                  {errors.stock && <p className="col-span-4 text-destructive text-xs text-right">{errors.stock.message}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="itemPrice" className="text-right">Price</Label>
                  <Input id="itemPrice" type="number" step="0.01" {...register("price")} className="col-span-3" />
                  {errors.price && <p className="col-span-4 text-destructive text-xs text-right">{errors.price.message}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="itemSupplier" className="text-right">Supplier</Label>
                  <Input id="itemSupplier" {...register("supplier")} className="col-span-3" />
                  {errors.supplier && <p className="col-span-4 text-destructive text-xs text-right">{errors.supplier.message}</p>}
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit">Add Item</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Stock Control</CardTitle>
          <CardDescription>Monitor and manage medication inventory levels.</CardDescription>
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
                  {categories.map(category => (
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
                <TableHead className="text-right">Price</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Last Restocked</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.length > 0 ? filteredInventory.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.id}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell><Badge variant="secondary">{item.category}</Badge></TableCell>
                  <TableCell className={`text-right font-semibold ${item.stock === 0 ? 'text-destructive' : item.stock < 20 ? 'text-yellow-600' : ''}`}>
                    {item.stock}
                  </TableCell>
                  <TableCell className="text-right">${item.price.toFixed(2)}</TableCell>
                  <TableCell>{item.supplier}</TableCell>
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
              )) : (
                 <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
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


    