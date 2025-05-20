
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { PackageSearch, MoreHorizontal, PlusCircle, Search, Filter, AlertTriangle, Info, CheckCircle, Edit3, Trash2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DatePicker } from "@/components/ui/date-picker";
import { format, parseISO, differenceInDays, isBefore, isValid } from 'date-fns';
import { MOCK_MEDICATIONS } from '@/lib/constants'; // Assuming MOCK_MEDICATIONS has expiryDate and reorderLevel

// InventoryItem type matches Medication type structure from constants for consistency
interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  supplier: string;
  lastRestocked: string; // Should be ISO string
  reorderLevel?: number;
  expiryDate?: string; // ISO string
  imageUrl: string; // Added from Medication type
  dataAiHint?: string; // Added from Medication type
  unit?: string; // Added from Medication type
  dosageForm?: string; // Added from Medication type
  manufacturer?: string; // Added from Medication type
}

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
  unit: z.string().optional(),
  // imageUrl and dataAiHint are typically not part of an add/edit form directly for simplicity here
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

const EXPIRY_WARNING_DAYS = 30;

export default function InventoryManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_MEDICATIONS.map(med => ({...med, lastRestocked: formatISO(new Date()) }))); // Adapt MOCK_MEDICATIONS
  
  const [isItemFormOpen, setIsItemFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);
  
  const initialCategories = ['all', ...new Set(inventory.map(item => item.category).filter(Boolean).sort())];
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
      unit: '',
    },
  });
  
  const watchCategory = form.watch("category");

  useEffect(() => {
    setAvailableCategories(['all', ...new Set(inventory.map(item => item.category).filter(Boolean).sort())]);
  }, [inventory]);

  useEffect(() => {
    if (editingItem) {
      form.reset({
        name: editingItem.name,
        category: editingItem.category,
        stock: editingItem.stock,
        price: editingItem.price,
        supplier: editingItem.supplier,
        reorderLevel: editingItem.reorderLevel,
        expiryDate: editingItem.expiryDate ? parseISO(editingItem.expiryDate) : undefined,
        unit: editingItem.unit,
        newCategoryName: '', // Reset new category name
      });
       // Ensure the selected category is available in the dropdown for editing
      if (!availableCategories.includes(editingItem.category)) {
        setAvailableCategories(prev => Array.from(new Set([...prev, editingItem.category])).sort());
      }
      setIsAddingNewCategory(false); // Ensure new category input is hidden when editing
    } else {
      form.reset();
    }
  }, [editingItem, form, availableCategories]);

  useEffect(() => {
    if (watchCategory === 'add_new_category') {
      setIsAddingNewCategory(true);
    } else {
      setIsAddingNewCategory(false);
      if(!editingItem || watchCategory !== editingItem.category) { // Only clear if not editing or category changed
         form.setValue('newCategoryName', ''); 
      }
    }
  }, [watchCategory, form, editingItem]);


  const filteredInventory = inventory.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterCategory === 'all' || item.category === filterCategory)
  );
  
  const handleOpenFormDialog = (item: InventoryItem | null = null) => {
    setEditingItem(item);
    setIsItemFormOpen(true);
  };

  const handleCloseFormDialog = () => {
    setIsItemFormOpen(false);
    setEditingItem(null);
    form.reset();
    setIsAddingNewCategory(false);
  };

  const handleFormSubmit: SubmitHandler<InventoryItemFormData> = (data) => {
    let finalItemCategory = data.category;

    if (data.category === 'add_new_category' && data.newCategoryName) {
      finalItemCategory = data.newCategoryName.trim();
      if (!availableCategories.includes(finalItemCategory)) {
         setAvailableCategories(prev => Array.from(new Set([...prev.filter(c=>c !== 'all'), finalItemCategory])).sort());
      }
    }

    const itemData: Omit<InventoryItem, 'id' | 'lastRestocked' | 'imageUrl' | 'dataAiHint' | 'dosageForm' | 'manufacturer'> = {
      name: data.name,
      category: finalItemCategory,
      stock: data.stock,
      price: data.price,
      supplier: data.supplier,
      reorderLevel: data.reorderLevel,
      expiryDate: data.expiryDate ? formatISO(data.expiryDate) : undefined,
      unit: data.unit,
    };

    if (editingItem) {
      setInventory(prev => prev.map(i => i.id === editingItem.id ? { ...editingItem, ...itemData } : i));
    } else {
      const newItem: InventoryItem = {
        ...itemData,
        id: `MED${String(Date.now()).slice(-4)}`,
        lastRestocked: formatISO(new Date()),
        imageUrl: 'https://placehold.co/300x200.png', // Default placeholder
        dataAiHint: 'medicine product', // Default hint
        // Dosage form & manufacturer could be added to the form if needed
      };
      setInventory(prev => [...prev, newItem]);
    }
    handleCloseFormDialog();
  };
  
  const handleOpenDeleteConfirm = (item: InventoryItem) => {
    setItemToDelete(item);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteItem = () => {
    if (itemToDelete) {
      setInventory(prev => prev.filter(i => i.id !== itemToDelete.id));
      setIsDeleteConfirmOpen(false);
      setItemToDelete(null);
    }
  };

  const getExpiryStatus = (expiryDateString?: string) => {
    if (!expiryDateString) return { text: 'N/A', color: 'text-muted-foreground', Icon: Info };
    const expiry = parseISO(expiryDateString);
    if (!isValid(expiry)) return { text: 'Invalid Date', color: 'text-destructive', Icon: AlertTriangle };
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
        <Button className="mt-4 sm:mt-0" onClick={() => handleOpenFormDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Item
        </Button>
      </header>

      <Dialog open={isItemFormOpen} onOpenChange={(isOpen) => {
        if (!isOpen) handleCloseFormDialog(); else setIsItemFormOpen(true);
      }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit Inventory Item" : "Add New Inventory Item"}</DialogTitle>
            <DialogDescription>
              Fill in the details below.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 mt-4 max-h-[70vh] overflow-y-auto p-1">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-start gap-x-4">
                    <FormLabel className="text-right col-span-1 pt-2">Name</FormLabel>
                    <div className="col-span-3">
                      <FormControl><Input placeholder="Medication name" {...field} /></FormControl>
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
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl>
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
                        <FormControl><Input placeholder="Enter new category name" {...field} /></FormControl>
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
                      <FormControl><Input type="number" placeholder="0" {...field} /></FormControl>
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
                      <FormControl><Input type="number" placeholder="0" {...field} /></FormControl>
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
                    <FormLabel className="text-right col-span-1 pt-2">Price ($)</FormLabel>
                    <div className="col-span-3">
                      <FormControl><Input type="number" step="0.01" placeholder="0.00" {...field} /></FormControl>
                      <FormMessage className="mt-1 text-xs" />
                    </div>
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-start gap-x-4">
                    <FormLabel className="text-right col-span-1 pt-2">Unit</FormLabel>
                    <div className="col-span-3">
                      <FormControl><Input placeholder="e.g., box of 24, 100ml bottle" {...field} /></FormControl>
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
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select a supplier" /></SelectTrigger></FormControl>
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
                      <FormControl><DatePicker date={field.value} onDateChange={field.onChange} /></FormControl>
                      <FormMessage className="mt-1 text-xs" />
                    </div>
                  </FormItem>
                )}
              />
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={handleCloseFormDialog}>Cancel</Button>
                <Button type="submit">{editingItem ? "Save Changes" : "Add Item"}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the item &quot;{itemToDelete?.name}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteItem} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
                  <TableCell>{item.name} {item.unit && <span className="text-xs text-muted-foreground">({item.unit})</span>}</TableCell>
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
                  <TableCell>{item.lastRestocked ? format(parseISO(item.lastRestocked), 'PP') : 'N/A'}</TableCell>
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
                        <DropdownMenuItem onClick={() => alert(`Viewing details for ${item.name}`)}>View Details</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenFormDialog(item)}>
                          <Edit3 className="mr-2 h-4 w-4" /> Edit Item
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => alert('Adjust stock functionality to be implemented.')}>Adjust Stock</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive hover:!bg-destructive/10" onClick={() => handleOpenDeleteConfirm(item)}>
                          <Trash2 className="mr-2 h-4 w-4" /> Delete Item
                        </DropdownMenuItem>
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

    