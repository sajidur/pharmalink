
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ShoppingCart, PlusCircle, Search, MoreHorizontal, Truck, Edit3, Trash2, PackageCheck, FileText } from "lucide-react";
import { useForm, type SubmitHandler, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DatePicker } from "@/components/ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MOCK_SUPPLIER_NAMES } from '@/lib/constants';
import { format, parseISO, isValid } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

type PurchaseOrderStatus = 'Draft' | 'Ordered' | 'Partially Received' | 'Received' | 'Cancelled';
const PO_STATUSES: PurchaseOrderStatus[] = ['Draft', 'Ordered', 'Partially Received', 'Received', 'Cancelled'];

interface PurchaseOrder {
  id: string;
  supplierName: string;
  orderDate: string; // ISO String
  expectedDelivery: string; // ISO String
  totalAmount: number;
  status: PurchaseOrderStatus;
}

const MOCK_PURCHASE_ORDERS_INITIAL: PurchaseOrder[] = [
  { id: 'PO001', supplierName: 'PharmaSupply Co.', orderDate: '2024-07-01', expectedDelivery: '2024-07-10', totalAmount: 1250.00, status: 'Received' },
  { id: 'PO002', supplierName: 'MediSource Inc.', orderDate: '2024-07-15', expectedDelivery: '2024-07-25', totalAmount: 875.50, status: 'Ordered' },
  { id: 'PO003', supplierName: 'NutriLife Ltd.', orderDate: '2024-07-20', expectedDelivery: '2024-07-30', totalAmount: 300.75, status: 'Draft' },
];

const purchaseOrderSchema = z.object({
  supplierName: z.string().min(1, "Supplier name is required"),
  orderDate: z.date({ required_error: "Order date is required." }),
  expectedDelivery: z.date({ required_error: "Expected delivery date is required." }),
  totalAmount: z.coerce.number().positive("Total amount must be a positive number"),
  status: z.enum(PO_STATUSES, { errorMap: () => ({ message: "Invalid status" }) }).default('Draft'),
});

type PurchaseOrderFormData = z.infer<typeof purchaseOrderSchema>;

export default function PurchaseManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(MOCK_PURCHASE_ORDERS_INITIAL);
  const [isPOFormOpen, setIsPOFormOpen] = useState(false);
  const [editingPO, setEditingPO] = useState<PurchaseOrder | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [poToDelete, setPoToDelete] = useState<PurchaseOrder | null>(null);
  const { toast } = useToast();

  const { control, handleSubmit, register, reset, formState: { errors }, setValue } = useForm<PurchaseOrderFormData>({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: { 
      supplierName: '', 
      orderDate: new Date(), 
      expectedDelivery: new Date(new Date().setDate(new Date().getDate() + 7)), // Default 7 days from order
      totalAmount: 0, 
      status: 'Draft' 
    }
  });

  useEffect(() => {
    if (editingPO) {
      setValue("supplierName", editingPO.supplierName);
      setValue("orderDate", parseISO(editingPO.orderDate));
      setValue("expectedDelivery", parseISO(editingPO.expectedDelivery));
      setValue("totalAmount", editingPO.totalAmount);
      setValue("status", editingPO.status);
    } else {
      reset({ 
        supplierName: '', 
        orderDate: new Date(), 
        expectedDelivery: new Date(new Date().setDate(new Date().getDate() + 7)),
        totalAmount: 0, 
        status: 'Draft' 
      });
    }
  }, [editingPO, setValue, reset]);

  const filteredPurchaseOrders = purchaseOrders.filter(po =>
    po.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    po.supplierName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenFormDialog = (po: PurchaseOrder | null = null) => {
    setEditingPO(po);
    setIsPOFormOpen(true);
  };

  const handleCloseFormDialog = () => {
    setIsPOFormOpen(false);
    setEditingPO(null);
    reset();
  };

  const handleFormSubmit: SubmitHandler<PurchaseOrderFormData> = (data) => {
    const poData = {
      ...data,
      orderDate: format(data.orderDate, 'yyyy-MM-dd'),
      expectedDelivery: format(data.expectedDelivery, 'yyyy-MM-dd'),
    };

    if (editingPO) {
      setPurchaseOrders(prev => prev.map(p => p.id === editingPO.id ? { ...editingPO, ...poData } : p));
      toast({ title: "Purchase Order Updated", description: `PO ID: ${editingPO.id} has been updated.` });
    } else {
      const newPO: PurchaseOrder = {
        id: `PO${String(Date.now()).slice(-4)}`,
        ...poData,
      };
      setPurchaseOrders(prev => [...prev, newPO]);
      toast({ title: "Purchase Order Created", description: `New PO ID: ${newPO.id} added.` });
    }
    handleCloseFormDialog();
  };

  const handleOpenDeleteConfirm = (po: PurchaseOrder) => {
    setPoToDelete(po);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeletePO = () => {
    if (poToDelete) {
      setPurchaseOrders(prev => prev.filter(p => p.id !== poToDelete.id));
      toast({ title: "Purchase Order Deleted", description: `PO ID: ${poToDelete.id} has been deleted.`, variant: "destructive" });
      setIsDeleteConfirmOpen(false);
      setPoToDelete(null);
    }
  };
  
  const handleUpdateStatus = (poId: string, newStatus: PurchaseOrderStatus) => {
    setPurchaseOrders(prevOrders =>
      prevOrders.map(order =>
        order.id === poId ? { ...order, status: newStatus } : order
      )
    );
    toast({
      title: `PO ${poId} status updated to ${newStatus}.`,
    });
  };


  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <ShoppingCart className="mr-3 h-8 w-8" /> Purchase Management
          </h1>
          <p className="text-muted-foreground">Create and track purchase orders to suppliers.</p>
        </div>
        <Button className="mt-4 sm:mt-0" onClick={() => handleOpenFormDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Create New Purchase Order
        </Button>
      </header>

      <Dialog open={isPOFormOpen} onOpenChange={(isOpen) => {
        if(!isOpen) handleCloseFormDialog(); else setIsPOFormOpen(true);
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingPO ? "Edit Purchase Order" : "Create New Purchase Order"}</DialogTitle>
            <DialogDescription>
              {editingPO ? "Update the details of this purchase order." : "Fill in the details to create a new PO."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="po_supplierName">Supplier Name</Label>
                <Controller name="supplierName" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="po_supplierName"><SelectValue placeholder="Select a supplier" /></SelectTrigger>
                    <SelectContent>
                      {MOCK_SUPPLIER_NAMES.map(sup => (<SelectItem key={sup} value={sup}>{sup}</SelectItem>))}
                    </SelectContent>
                  </Select>
                )} />
                {errors.supplierName && <p className="text-destructive text-xs">{errors.supplierName.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="po_orderDate">Order Date</Label>
                <Controller name="orderDate" control={control} render={({ field }) => <DatePicker date={field.value} onDateChange={field.onChange} />} />
                {errors.orderDate && <p className="text-destructive text-xs">{errors.orderDate.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="po_expectedDelivery">Expected Delivery Date</Label>
                <Controller name="expectedDelivery" control={control} render={({ field }) => <DatePicker date={field.value} onDateChange={field.onChange} />} />
                {errors.expectedDelivery && <p className="text-destructive text-xs">{errors.expectedDelivery.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="po_totalAmount">Total Amount ($)</Label>
                <Input id="po_totalAmount" type="number" step="0.01" {...register("totalAmount")} />
                {errors.totalAmount && <p className="text-destructive text-xs">{errors.totalAmount.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="po_status">Status</Label>
                <Controller name="status" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="po_status"><SelectValue placeholder="Select status" /></SelectTrigger>
                    <SelectContent>
                      {PO_STATUSES.map(stat => (<SelectItem key={stat} value={stat}>{stat}</SelectItem>))}
                    </SelectContent>
                  </Select>
                )} />
                {errors.status && <p className="text-destructive text-xs">{errors.status.message}</p>}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseFormDialog}>Cancel</Button>
              <Button type="submit">{editingPO ? "Save Changes" : "Create PO"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the Purchase Order ID: &quot;{poToDelete?.id}&quot; from supplier &quot;{poToDelete?.supplierName}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPoToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePO} className="bg-destructive hover:bg-destructive/90">Delete PO</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>


      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Purchase Orders</CardTitle>
          <CardDescription>Manage your orders with suppliers.</CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by PO ID or Supplier..."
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
                <TableHead>PO ID</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Expected Delivery</TableHead>
                <TableHead className="text-right">Total Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPurchaseOrders.length > 0 ? filteredPurchaseOrders.map((po) => (
                <TableRow key={po.id}>
                  <TableCell className="font-medium">{po.id}</TableCell>
                  <TableCell>{po.supplierName}</TableCell>
                  <TableCell>{isValid(parseISO(po.orderDate)) ? format(parseISO(po.orderDate), 'PP') : po.orderDate}</TableCell>
                  <TableCell>{isValid(parseISO(po.expectedDelivery)) ? format(parseISO(po.expectedDelivery), 'PP') : po.expectedDelivery}</TableCell>
                  <TableCell className="text-right">${po.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                     <span className={`px-2 py-1 text-xs rounded-full font-medium
                        ${po.status === 'Received' ? 'bg-green-100 text-green-700' :
                          po.status === 'Ordered' ? 'bg-blue-100 text-blue-700' :
                          po.status === 'Draft' ? 'bg-gray-100 text-gray-700' :
                          po.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'}`}>
                      {po.status}
                    </span>
                  </TableCell>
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
                        <DropdownMenuItem onClick={() => alert(`Viewing details for PO ${po.id}`)}><FileText className="mr-2 h-4 w-4"/>View Details</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenFormDialog(po)}><Edit3 className="mr-2 h-4 w-4"/>Edit PO</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Update Status</DropdownMenuLabel>
                        {PO_STATUSES.filter(s => s !== po.status).map(status => (
                             <DropdownMenuItem key={status} onClick={() => handleUpdateStatus(po.id, status)} disabled={po.status === status}>
                                Mark as {status}
                            </DropdownMenuItem>
                        ))}
                        {po.status === 'Ordered' && <DropdownMenuItem onClick={() => alert(`Receive items for PO ${po.id}`)}><PackageCheck className="mr-2 h-4 w-4"/>Receive Items</DropdownMenuItem>}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive hover:!bg-destructive/10" onClick={() => handleOpenDeleteConfirm(po)}>
                            <Trash2 className="mr-2 h-4 w-4"/>Delete PO
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No purchase orders found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="mt-6 shadow-lg">
        <CardHeader>
            <CardTitle className="flex items-center"><Truck className="mr-2 text-accent"/> Supplier Interactions</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">This section will provide tools for managing supplier communications, tracking order histories, and evaluating supplier performance. (Under Development)</p>
        </CardContent>
      </Card>
    </div>
  );
}
