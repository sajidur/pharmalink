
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
import { Contact, MoreHorizontal, PlusCircle, Search, Edit3, Trash2 } from "lucide-react";
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Mock customer data type
interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  joinedDate: string;
}

const MOCK_CUSTOMERS_INITIAL: Customer[] = [
  { id: 'CUST001', name: 'Alice Wonderland', email: 'alice@example.com', phone: '555-0101', joinedDate: '2023-01-15' },
  { id: 'CUST002', name: 'Bob The Builder', email: 'bob@example.com', phone: '555-0102', joinedDate: '2023-02-20' },
  { id: 'CUST003', name: 'Charlie Brown', email: 'charlie@example.com', phone: '555-0103', joinedDate: '2023-03-10' },
];

const customerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number seems too short").regex(/^\+?[0-9\s-()]*$/, "Invalid phone number format"),
});

type CustomerFormData = z.infer<typeof customerSchema>;

export default function CustomerManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS_INITIAL);
  const [isCustomerFormOpen, setIsCustomerFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);

  const { register, handleSubmit, reset, formState: { errors }, setValue } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
  });

  useEffect(() => {
    if (editingCustomer) {
      setValue("name", editingCustomer.name);
      setValue("email", editingCustomer.email);
      setValue("phone", editingCustomer.phone);
    } else {
      reset({ name: '', email: '', phone: '' });
    }
  }, [editingCustomer, setValue, reset]);

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenFormDialog = (customer: Customer | null = null) => {
    setEditingCustomer(customer);
    setIsCustomerFormOpen(true);
  };

  const handleCloseFormDialog = () => {
    setIsCustomerFormOpen(false);
    setEditingCustomer(null);
    reset();
  };

  const handleFormSubmit: SubmitHandler<CustomerFormData> = (data) => {
    if (editingCustomer) {
      // Update existing customer
      setCustomers(prev => prev.map(c => c.id === editingCustomer.id ? { ...c, ...data } : c));
    } else {
      // Add new customer
      const newCustomer: Customer = {
        id: `CUST${String(Date.now()).slice(-4)}`, // More unique ID
        name: data.name,
        email: data.email,
        phone: data.phone,
        joinedDate: new Date().toISOString().split('T')[0], // Current date
      };
      setCustomers(prev => [...prev, newCustomer]);
    }
    handleCloseFormDialog();
  };

  const handleOpenDeleteConfirm = (customer: Customer) => {
    setCustomerToDelete(customer);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteCustomer = () => {
    if (customerToDelete) {
      setCustomers(prev => prev.filter(c => c.id !== customerToDelete.id));
      setIsDeleteConfirmOpen(false);
      setCustomerToDelete(null);
    }
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Contact className="mr-3 h-8 w-8" /> Customer Management
          </h1>
          <p className="text-muted-foreground">Manage customer information and history.</p>
        </div>
        <Button className="mt-4 sm:mt-0" onClick={() => handleOpenFormDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Customer
        </Button>
      </header>

      <Dialog open={isCustomerFormOpen} onOpenChange={(isOpen) => {
        if (!isOpen) handleCloseFormDialog(); else setIsCustomerFormOpen(true);
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingCustomer ? "Edit Customer" : "Add New Customer"}</DialogTitle>
            <DialogDescription>
              {editingCustomer ? "Update the customer's details below." : "Fill in the details below to add a new customer."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Name</Label>
                <Input id="name" {...register("name")} className="col-span-3" />
                {errors.name && <p className="col-span-4 text-destructive text-xs text-right">{errors.name.message}</p>}
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">Email</Label>
                <Input id="email" type="email" {...register("email")} className="col-span-3" />
                {errors.email && <p className="col-span-4 text-destructive text-xs text-right">{errors.email.message}</p>}
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phone" className="text-right">Phone</Label>
                <Input id="phone" {...register("phone")} className="col-span-3" />
                {errors.phone && <p className="col-span-4 text-destructive text-xs text-right">{errors.phone.message}</p>}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseFormDialog}>Cancel</Button>
              <Button type="submit">{editingCustomer ? "Save Changes" : "Add Customer"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the customer &quot;{customerToDelete?.name}&quot; and remove their data from your servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setCustomerToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCustomer} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Customer Database</CardTitle>
          <CardDescription>View, edit, and manage customer profiles.</CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search customers by name or email..."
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
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Joined Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.length > 0 ? filteredCustomers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium">{customer.id}</TableCell>
                  <TableCell>{customer.name}</TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell>{customer.joinedDate}</TableCell>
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
                        <DropdownMenuItem onClick={() => alert(`Viewing details for ${customer.name} (ID: ${customer.id})`)}>
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenFormDialog(customer)}>
                          <Edit3 className="mr-2 h-4 w-4" /> Edit Customer
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive hover:!bg-destructive/10" onClick={() => handleOpenDeleteConfirm(customer)}>
                          <Trash2 className="mr-2 h-4 w-4" /> Delete Customer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No customers found.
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

    