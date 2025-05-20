
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ShoppingCart, PlusCircle, Search, MoreHorizontal, Truck, Edit3, Trash2, PackageCheck, FileText, PackagePlus, MinusCircle } from "lucide-react";
import { useForm, type SubmitHandler, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DatePicker } from "@/components/ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MOCK_SUPPLIER_NAMES, MOCK_MEDICATIONS } from '@/lib/constants';
import type { Medication } from '@/types';
import { format, parseISO, isValid } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

type PurchaseOrderStatus = 'Draft' | 'Ordered' | 'Partially Received' | 'Received' | 'Cancelled';
const PO_STATUSES: PurchaseOrderStatus[] = ['Draft', 'Ordered', 'Partially Received', 'Received', 'Cancelled'];

interface PurchaseOrderItem {
  id: string; // Unique ID for the item line in the PO
  medicationId: string;
  medicationName: string;
  quantity: number;
  unitCost: number;
}

interface PurchaseOrder {
  id: string; // PO ID
  supplierName: string;
  orderDate: string; // ISO String
  expectedDelivery: string; // ISO String
  items: PurchaseOrderItem[];
  status: PurchaseOrderStatus;
}

// Calculate total amount for display
const calculateTotalAmount = (items: PurchaseOrderItem[]): number => {
  return items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
};

const MOCK_PURCHASE_ORDERS_INITIAL: PurchaseOrder[] = [
  { 
    id: 'PO001', 
    supplierName: 'PharmaSupply Co.', 
    orderDate: '2024-07-01', 
    expectedDelivery: '2024-07-10', 
    items: [
      { id: 'item1-1', medicationId: MOCK_MEDICATIONS[0].id, medicationName: MOCK_MEDICATIONS[0].name, quantity: 10, unitCost: MOCK_MEDICATIONS[0].price * 0.8 }, // Assuming 20% discount for purchase
      { id: 'item1-2', medicationId: MOCK_MEDICATIONS[1].id, medicationName: MOCK_MEDICATIONS[1].name, quantity: 5, unitCost: MOCK_MEDICATIONS[1].price * 0.8 },
    ],
    status: 'Received' 
  },
  { 
    id: 'PO002', 
    supplierName: 'MediSource Inc.', 
    orderDate: '2024-07-15', 
    expectedDelivery: '2024-07-25', 
    items: [
      { id: 'item2-1', medicationId: MOCK_MEDICATIONS[2].id, medicationName: MOCK_MEDICATIONS[2].name, quantity: 20, unitCost: MOCK_MEDICATIONS[2].price * 0.75 },
    ],
    status: 'Ordered' 
  },
];

const purchaseOrderItemSchema = z.object({
  id: z.string(),
  medicationId: z.string().min(1, "Medication must be selected"),
  medicationName: z.string(), // Will be populated based on medicationId
  quantity: z.coerce.number().positive("Quantity must be a positive number"),
  unitCost: z.coerce.number().positive("Unit cost must be a positive number"),
});

const purchaseOrderSchema = z.object({
  supplierName: z.string().min(1, "Supplier name is required"),
  orderDate: z.date({ required_error: "Order date is required." }),
  expectedDelivery: z.date({ required_error: "Expected delivery date is required." }),
  items: z.array(purchaseOrderItemSchema).min(1, "At least one item is required in the purchase order."),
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
  
  const [currentMedicationSelection, setCurrentMedicationSelection] = useState<{medicationId: string, quantity: string, unitCost: string}>({medicationId: '', quantity: '1', unitCost: '0'});

  const { toast } = useToast();

  const form = useForm<PurchaseOrderFormData>({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: { 
      supplierName: '', 
      orderDate: new Date(), 
      expectedDelivery: new Date(new Date().setDate(new Date().getDate() + 7)),
      items: [],
      status: 'Draft' 
    }
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "items",
    keyName: "fieldId" // important to avoid issues with default "id"
  });

  const watchItems = form.watch("items");
  const calculatedFormTotal = useMemo(() => calculateTotalAmount(watchItems || []), [watchItems]);


  useEffect(() => {
    if (editingPO) {
      form.reset({
        supplierName: editingPO.supplierName,
        orderDate: parseISO(editingPO.orderDate),
        expectedDelivery: parseISO(editingPO.expectedDelivery),
        items: editingPO.items.map(item => ({...item, unitCost: Number(item.unitCost), quantity: Number(item.quantity) })), // Ensure numbers
        status: editingPO.status,
      });
    } else {
      form.reset({ 
        supplierName: '', 
        orderDate: new Date(), 
        expectedDelivery: new Date(new Date().setDate(new Date().getDate() + 7)),
        items: [], 
        status: 'Draft' 
      });
    }
     setCurrentMedicationSelection({medicationId: '', quantity: '1', unitCost: '0'});
  }, [editingPO, form]);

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
    form.reset();
  };

  const handleAddItemToForm = () => {
    const selectedMed = MOCK_MEDICATIONS.find(m => m.id === currentMedicationSelection.medicationId);
    if (!selectedMed) {
      toast({ title: "Error", description: "Please select a medication.", variant: "destructive" });
      return;
    }
    const quantity = parseInt(currentMedicationSelection.quantity, 10);
    const unitCost = parseFloat(currentMedicationSelection.unitCost);

    if (isNaN(quantity) || quantity <= 0) {
      toast({ title: "Error", description: "Please enter a valid quantity.", variant: "destructive" });
      return;
    }
    if (isNaN(unitCost) || unitCost <= 0) {
      toast({ title: "Error", description: "Please enter a valid unit cost.", variant: "destructive" });
      return;
    }
    
    append({
      id: `item-${Date.now()}`, // Unique ID for the form item line
      medicationId: selectedMed.id,
      medicationName: selectedMed.name,
      quantity: quantity,
      unitCost: unitCost,
    });
    setCurrentMedicationSelection({medicationId: '', quantity: '1', unitCost: '0'}); // Reset selection
  };


  const handleFormSubmit: SubmitHandler<PurchaseOrderFormData> = (data) => {
    const poData: Omit<PurchaseOrder, 'id'> = {
      ...data,
      orderDate: format(data.orderDate, 'yyyy-MM-dd'),
      expectedDelivery: format(data.expectedDelivery, 'yyyy-MM-dd'),
      items: data.items.map(item => ({...item, quantity: Number(item.quantity), unitCost: Number(item.unitCost)})) // ensure numbers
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
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingPO ? "Edit Purchase Order" : "Create New Purchase Order"}</DialogTitle>
            <DialogDescription>
              {editingPO ? "Update the details of this purchase order." : "Fill in the details to create a new PO."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleFormSubmit)}>
            <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="space-y-1.5">
                <Label htmlFor="po_supplierName">Supplier Name</Label>
                <Controller name="supplierName" control={form.control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="po_supplierName"><SelectValue placeholder="Select a supplier" /></SelectTrigger>
                    <SelectContent>
                      {MOCK_SUPPLIER_NAMES.map(sup => (<SelectItem key={sup} value={sup}>{sup}</SelectItem>))}
                    </SelectContent>
                  </Select>
                )} />
                {form.formState.errors.supplierName && <p className="text-destructive text-xs">{form.formState.errors.supplierName.message}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="po_orderDate">Order Date</Label>
                  <Controller name="orderDate" control={form.control} render={({ field }) => <DatePicker date={field.value} onDateChange={field.onChange} />} />
                  {form.formState.errors.orderDate && <p className="text-destructive text-xs">{form.formState.errors.orderDate.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="po_expectedDelivery">Expected Delivery Date</Label>
                  <Controller name="expectedDelivery" control={form.control} render={({ field }) => <DatePicker date={field.value} onDateChange={field.onChange} />} />
                  {form.formState.errors.expectedDelivery && <p className="text-destructive text-xs">{form.formState.errors.expectedDelivery.message}</p>}
                </div>
              </div>
              
              <Separator className="my-4" />
              <h4 className="text-md font-semibold mb-2">Order Items</h4>
               {form.formState.errors.items && !form.formState.errors.items.root && <p className="text-destructive text-xs mb-2">{form.formState.errors.items.message}</p>}
               {form.formState.errors.items?.root && <p className="text-destructive text-xs mb-2">{form.formState.errors.items.root.message}</p>}


              {/* Item Adding Section */}
              <Card className="p-4 bg-muted/50">
                 <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr_auto] gap-3 items-end">
                    <div className="space-y-1.5">
                        <Label htmlFor="item_medicationId">Medication</Label>
                        <Select 
                            value={currentMedicationSelection.medicationId}
                            onValueChange={(value) => setCurrentMedicationSelection(prev => ({...prev, medicationId: value}))}
                        >
                            <SelectTrigger id="item_medicationId"><SelectValue placeholder="Select medication" /></SelectTrigger>
                            <SelectContent>
                                {MOCK_MEDICATIONS.map(med => (<SelectItem key={med.id} value={med.id}>{med.name} (Stock: {med.stock})</SelectItem>))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="item_quantity">Quantity</Label>
                        <Input id="item_quantity" type="number" placeholder="1" min="1" 
                            value={currentMedicationSelection.quantity}
                            onChange={(e) => setCurrentMedicationSelection(prev => ({...prev, quantity: e.target.value}))}
                        />
                    </div>
                     <div className="space-y-1.5">
                        <Label htmlFor="item_unitCost">Unit Cost ($)</Label>
                        <Input id="item_unitCost" type="number" placeholder="0.00" step="0.01" min="0.01"
                            value={currentMedicationSelection.unitCost}
                            onChange={(e) => setCurrentMedicationSelection(prev => ({...prev, unitCost: e.target.value}))}
                        />
                    </div>
                    <Button type="button" onClick={handleAddItemToForm} className="h-10" variant="outline"><PackagePlus className="mr-2 h-4 w-4"/>Add</Button>
                 </div>
              </Card>

              {/* Items List in Form */}
              {fields.length > 0 && (
                <div className="mt-4 space-y-2">
                  <Label>Items in this PO:</Label>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medication</TableHead>
                        <TableHead className="text-center">Qty</TableHead>
                        <TableHead className="text-right">Unit Cost</TableHead>
                        <TableHead className="text-right">Line Total</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {fields.map((item, index) => (
                        <TableRow key={item.fieldId}>
                          <TableCell>{item.medicationName}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-right">${Number(item.unitCost).toFixed(2)}</TableCell>
                          <TableCell className="text-right">${(Number(item.quantity) * Number(item.unitCost)).toFixed(2)}</TableCell>
                          <TableCell className="text-right">
                            <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => remove(index)}>
                              <MinusCircle className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
               <Separator className="my-4" />
               <div className="text-right font-semibold text-lg">
                    Total Order Amount: ${calculatedFormTotal.toFixed(2)}
                </div>


              <div className="space-y-1.5 mt-4">
                <Label htmlFor="po_status">Status</Label>
                <Controller name="status" control={form.control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="po_status"><SelectValue placeholder="Select status" /></SelectTrigger>
                    <SelectContent>
                      {PO_STATUSES.map(stat => (<SelectItem key={stat} value={stat}>{stat}</SelectItem>))}
                    </SelectContent>
                  </Select>
                )} />
                {form.formState.errors.status && <p className="text-destructive text-xs">{form.formState.errors.status.message}</p>}
              </div>
            </div>
            <DialogFooter className="mt-4 pt-4 border-t">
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
              {filteredPurchaseOrders.length > 0 ? filteredPurchaseOrders.map((po) => {
                const totalDisplayAmount = calculateTotalAmount(po.items);
                return (
                <TableRow key={po.id}>
                  <TableCell className="font-medium">{po.id}</TableCell>
                  <TableCell>{po.supplierName}</TableCell>
                  <TableCell>{isValid(parseISO(po.orderDate)) ? format(parseISO(po.orderDate), 'PP') : po.orderDate}</TableCell>
                  <TableCell>{isValid(parseISO(po.expectedDelivery)) ? format(parseISO(po.expectedDelivery), 'PP') : po.expectedDelivery}</TableCell>
                  <TableCell className="text-right">${totalDisplayAmount.toFixed(2)}</TableCell>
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
                        <DropdownMenuItem onClick={() => alert(`Viewing details for PO ${po.id}. Items: ${po.items.map(i => `${i.medicationName} (Qty: ${i.quantity}, Cost: $${i.unitCost.toFixed(2)})`).join(', ')}`)}><FileText className="mr-2 h-4 w-4"/>View Details</DropdownMenuItem>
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
              )}) : (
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

    
