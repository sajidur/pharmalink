
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Truck, MoreHorizontal, PlusCircle, Search, Edit3, Trash2 } from "lucide-react";
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Mock supplier data type
interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  lastOrderDate: string;
}

const MOCK_SUPPLIERS_INITIAL: Supplier[] = [
  { id: 'SUP001', name: 'PharmaSupply Co.', contactPerson: 'John Doe', email: 'john.doe@pharmasupply.com', phone: '555-0201', lastOrderDate: '2024-07-01' },
  { id: 'SUP002', name: 'MediSource Inc.', contactPerson: 'Jane Smith', email: 'jane.smith@medisource.com', phone: '555-0202', lastOrderDate: '2024-06-15' },
  { id: 'SUP003', name: 'NutriLife Ltd.', contactPerson: 'Peter Jones', email: 'peter.jones@nutrilife.com', phone: '555-0203', lastOrderDate: '2024-07-10' },
];

const supplierSchema = z.object({
  name: z.string().min(2, "Supplier name must be at least 2 characters"),
  contactPerson: z.string().min(2, "Contact person name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number seems too short").regex(/^\+?[0-9\s-()]*$/, "Invalid phone number format"),
});

type SupplierFormData = z.infer<typeof supplierSchema>;

export default function SupplierManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [suppliers, setSuppliers] = useState<Supplier[]>(MOCK_SUPPLIERS_INITIAL);
  const [isSupplierFormOpen, setIsSupplierFormOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null);

  const { register, handleSubmit, reset, formState: { errors }, setValue } = useForm<SupplierFormData>({
    resolver: zodResolver(supplierSchema),
  });

  useEffect(() => {
    if (editingSupplier) {
      setValue("name", editingSupplier.name);
      setValue("contactPerson", editingSupplier.contactPerson);
      setValue("email", editingSupplier.email);
      setValue("phone", editingSupplier.phone);
    } else {
      reset({ name: '', contactPerson: '', email: '', phone: '' });
    }
  }, [editingSupplier, setValue, reset]);

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.contactPerson.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenFormDialog = (supplier: Supplier | null = null) => {
    setEditingSupplier(supplier);
    setIsSupplierFormOpen(true);
  };

  const handleCloseFormDialog = () => {
    setIsSupplierFormOpen(false);
    setEditingSupplier(null);
    reset();
  };

  const handleFormSubmit: SubmitHandler<SupplierFormData> = (data) => {
    if (editingSupplier) {
      setSuppliers(prev => prev.map(s => s.id === editingSupplier.id ? { ...s, ...data } : s));
    } else {
      const newSupplier: Supplier = {
        id: `SUP${String(Date.now()).slice(-4)}`,
        name: data.name,
        contactPerson: data.contactPerson,
        email: data.email,
        phone: data.phone,
        lastOrderDate: new Date().toISOString().split('T')[0], 
      };
      setSuppliers(prev => [...prev, newSupplier]);
    }
    handleCloseFormDialog();
  };

  const handleOpenDeleteConfirm = (supplier: Supplier) => {
    setSupplierToDelete(supplier);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteSupplier = () => {
    if (supplierToDelete) {
      setSuppliers(prev => prev.filter(s => s.id !== supplierToDelete.id));
      setIsDeleteConfirmOpen(false);
      setSupplierToDelete(null);
    }
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Truck className="mr-3 h-8 w-8" /> Supplier Management
          </h1>
          <p className="text-muted-foreground">Manage supplier information and purchase orders.</p>
        </div>
        <Button className="mt-4 sm:mt-0" onClick={() => handleOpenFormDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Supplier
        </Button>
      </header>

      <Dialog open={isSupplierFormOpen} onOpenChange={(isOpen) => {
        if (!isOpen) handleCloseFormDialog(); else setIsSupplierFormOpen(true);
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingSupplier ? "Edit Supplier" : "Add New Supplier"}</DialogTitle>
            <DialogDescription>
              {editingSupplier ? "Update the supplier's details." : "Fill in the details to add a new supplier."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="s_name" className="text-right">Name</Label>
                <Input id="s_name" {...register("name")} className="col-span-3" />
                {errors.name && <p className="col-span-4 text-destructive text-xs text-right">{errors.name.message}</p>}
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="s_contactPerson" className="text-right">Contact Person</Label>
                <Input id="s_contactPerson" {...register("contactPerson")} className="col-span-3" />
                {errors.contactPerson && <p className="col-span-4 text-destructive text-xs text-right">{errors.contactPerson.message}</p>}
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="s_email" className="text-right">Email</Label>
                <Input id="s_email" type="email" {...register("email")} className="col-span-3" />
                {errors.email && <p className="col-span-4 text-destructive text-xs text-right">{errors.email.message}</p>}
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="s_phone" className="text-right">Phone</Label>
                <Input id="s_phone" {...register("phone")} className="col-span-3" />
                {errors.phone && <p className="col-span-4 text-destructive text-xs text-right">{errors.phone.message}</p>}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseFormDialog}>Cancel</Button>
              <Button type="submit">{editingSupplier ? "Save Changes" : "Add Supplier"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the supplier &quot;{supplierToDelete?.name}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSupplierToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSupplier} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Supplier Database</CardTitle>
          <CardDescription>View, edit, and manage supplier profiles and orders.</CardDescription>
           <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search suppliers by name or contact..."
              className="pl-8 w-full sm:w-1/3"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Contact Person</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Last Order</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSuppliers.length > 0 ? filteredSuppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell className="font-medium">{supplier.id}</TableCell>
                  <TableCell>{supplier.name}</TableCell>
                  <TableCell>{supplier.contactPerson}</TableCell>
                  <TableCell>{supplier.email}</TableCell>
                  <TableCell>{supplier.phone}</TableCell>
                  <TableCell>{supplier.lastOrderDate}</TableCell>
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
                        <DropdownMenuItem onClick={() => alert(`Viewing details for ${supplier.name}`)}>View Details</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenFormDialog(supplier)}>
                           <Edit3 className="mr-2 h-4 w-4" /> Edit Supplier
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => alert(`Viewing purchase orders for ${supplier.name}`)}>View Purchase Orders</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive hover:!bg-destructive/10" onClick={() => handleOpenDeleteConfirm(supplier)}>
                           <Trash2 className="mr-2 h-4 w-4" /> Delete Supplier
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No suppliers found.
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

    