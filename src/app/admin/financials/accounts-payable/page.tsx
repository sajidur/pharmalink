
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
import { DollarSign, Truck, Search, MoreHorizontal, FileSpreadsheet, PlusCircle, Edit3, BadgeCheck, CalendarClock, Trash2 } from "lucide-react"; // Changed Edit2 to Edit3
import { useForm, type SubmitHandler, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DatePicker } from "@/components/ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, parseISO, isValid } from 'date-fns';

type PayableStatus = 'Pending' | 'Paid' | 'Overdue';
const PAYABLE_STATUSES: PayableStatus[] = ['Pending', 'Paid', 'Overdue'];

interface Payable {
  id: string;
  supplierName: string;
  invoiceId: string;
  dueDate: string; // ISO String
  amountDue: number;
  status: PayableStatus;
}

const MOCK_SUPPLIER_NAMES_AP = ['PharmaSupply Co.', 'MediSource Inc.', 'NutriLife Ltd.', 'General Meds', 'Wellness Supplies'];

const MOCK_PAYABLES_INITIAL: Payable[] = [
  { id: 'AP001', supplierName: 'PharmaSupply Co.', invoiceId: 'PSINV789', dueDate: '2024-08-10', amountDue: 1250.00, status: 'Pending' },
  { id: 'AP002', supplierName: 'MediSource Inc.', invoiceId: 'MSINV456', dueDate: '2024-07-28', amountDue: 875.50, status: 'Paid' },
  { id: 'AP003', supplierName: 'NutriLife Ltd.', invoiceId: 'NLINV123', dueDate: '2024-07-01', amountDue: 300.75, status: 'Overdue' },
];

const payableSchema = z.object({
  supplierName: z.string().min(1, "Supplier name is required"),
  invoiceId: z.string().min(1, "Invoice ID is required"),
  dueDate: z.date({ required_error: "Due date is required." }),
  amountDue: z.coerce.number().positive("Amount due must be a positive number"),
  status: z.enum(PAYABLE_STATUSES, { errorMap: () => ({ message: "Invalid status" }) }).default('Pending'),
});

type PayableFormData = z.infer<typeof payableSchema>;

export default function AccountsPayablePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [payables, setPayables] = useState<Payable[]>(MOCK_PAYABLES_INITIAL);
  
  const [isBillFormOpen, setIsBillFormOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<Payable | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [billToDelete, setBillToDelete] = useState<Payable | null>(null);

  const { control, handleSubmit, register, reset, formState: { errors }, setValue } = useForm<PayableFormData>({
    resolver: zodResolver(payableSchema),
    defaultValues: { supplierName: '', invoiceId: '', dueDate: new Date(), amountDue: 0, status: 'Pending' }
  });

  useEffect(() => {
    if (editingBill) {
      setValue("supplierName", editingBill.supplierName);
      setValue("invoiceId", editingBill.invoiceId);
      setValue("dueDate", parseISO(editingBill.dueDate));
      setValue("amountDue", editingBill.amountDue);
      setValue("status", editingBill.status);
    } else {
      reset({ supplierName: '', invoiceId: '', dueDate: new Date(), amountDue: 0, status: 'Pending' });
    }
  }, [editingBill, setValue, reset]);

  const filteredPayables = payables.filter(ap =>
    ap.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ap.invoiceId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenFormDialog = (bill: Payable | null = null) => {
    setEditingBill(bill);
    setIsBillFormOpen(true);
  };

  const handleCloseFormDialog = () => {
    setIsBillFormOpen(false);
    setEditingBill(null);
    reset();
  };

  const handleFormSubmit: SubmitHandler<PayableFormData> = (data) => {
    const billData = {
      ...data,
      dueDate: format(data.dueDate, 'yyyy-MM-dd'),
    };

    if (editingBill) {
      setPayables(prev => prev.map(b => b.id === editingBill.id ? { ...editingBill, ...billData } : b));
    } else {
      const newBill: Payable = {
        id: `AP${String(Date.now()).slice(-4)}`,
        ...billData,
      };
      setPayables(prev => [...prev, newBill]);
    }
    handleCloseFormDialog();
  };

  const handleOpenDeleteConfirm = (bill: Payable) => {
    setBillToDelete(bill);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteBill = () => {
    if (billToDelete) {
      setPayables(prev => prev.filter(b => b.id !== billToDelete.id));
      setIsDeleteConfirmOpen(false);
      setBillToDelete(null);
    }
  };

  const handleMarkAsPaid = (billId: string) => {
    setPayables(prev => prev.map(b => b.id === billId ? { ...b, status: 'Paid'} : b));
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Truck className="mr-3 h-8 w-8" /> Accounts Payable
          </h1>
          <p className="text-muted-foreground">Track and manage payments to suppliers.</p>
        </div>
         <Button className="mt-4 sm:mt-0" onClick={() => handleOpenFormDialog()}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Supplier Bill
        </Button>
      </header>

      <Dialog open={isBillFormOpen} onOpenChange={(isOpen) => {
        if(!isOpen) handleCloseFormDialog(); else setIsBillFormOpen(true);
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingBill ? "Edit Supplier Bill" : "Add Supplier Bill"}</DialogTitle>
            <DialogDescription>
              {editingBill ? "Update the details of this bill." : "Record a new bill or invoice received from a supplier."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="ap_supplierName">Supplier Name</Label>
                <Controller name="supplierName" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="ap_supplierName"><SelectValue placeholder="Select a supplier" /></SelectTrigger>
                    <SelectContent>
                      {MOCK_SUPPLIER_NAMES_AP.map(sup => (<SelectItem key={sup} value={sup}>{sup}</SelectItem>))}
                    </SelectContent>
                  </Select>
                )} />
                {errors.supplierName && <p className="text-destructive text-xs">{errors.supplierName.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ap_invoiceId">Invoice ID</Label>
                <Input id="ap_invoiceId" {...register("invoiceId")} />
                {errors.invoiceId && <p className="text-destructive text-xs">{errors.invoiceId.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ap_dueDate">Due Date</Label>
                 <Controller name="dueDate" control={control} render={({ field }) => <DatePicker date={field.value} onDateChange={field.onChange} />} />
                {errors.dueDate && <p className="text-destructive text-xs">{errors.dueDate.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ap_amountDue">Amount Due ($)</Label>
                <Input id="ap_amountDue" type="number" step="0.01" {...register("amountDue")} />
                {errors.amountDue && <p className="text-destructive text-xs">{errors.amountDue.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ap_status">Status</Label>
                <Controller name="status" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="ap_status"><SelectValue placeholder="Select status" /></SelectTrigger>
                    <SelectContent>
                      {PAYABLE_STATUSES.map(stat => (<SelectItem key={stat} value={stat}>{stat}</SelectItem>))}
                    </SelectContent>
                  </Select>
                )} />
                {errors.status && <p className="text-destructive text-xs">{errors.status.message}</p>}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseFormDialog}>Cancel</Button>
              <Button type="submit">{editingBill ? "Save Changes" : "Add Bill"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the bill with Invoice ID: &quot;{billToDelete?.invoiceId}&quot; from supplier &quot;{billToDelete?.supplierName}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setBillToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteBill} className="bg-destructive hover:bg-destructive/90">Delete Bill</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="grid gap-6 md:grid-cols-3 mb-6">
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payable</CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$
                {payables.filter(p => p.status === 'Pending' || p.status === 'Overdue').reduce((sum, p) => sum + p.amountDue, 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Across all pending and overdue bills.</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Overdue</CardTitle>
            <DollarSign className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">$
                {payables.filter(p => p.status === 'Overdue').reduce((sum, p) => sum + p.amountDue, 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Amount past due date.</p>
          </CardContent>
        </Card>
         <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid This Month</CardTitle>
            <DollarSign className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">$
                {payables.filter(p => {
                    if (p.status !== 'Paid' || !isValid(parseISO(p.dueDate))) return false;
                    const paidDate = parseISO(p.dueDate); // Assuming payment date is dueDate for 'Paid' status
                    const today = new Date();
                    return paidDate.getMonth() === today.getMonth() && paidDate.getFullYear() === today.getFullYear();
                }).reduce((sum, p) => sum + p.amountDue, 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Current month payments.</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Supplier Bills Ledger</CardTitle>
          <CardDescription>Overview of all outstanding and paid supplier invoices/bills.</CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by Supplier or Invoice ID..."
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
                <TableHead>AP ID</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Invoice ID</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Amount Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayables.length > 0 ? filteredPayables.map((ap) => (
                <TableRow key={ap.id}>
                  <TableCell className="font-medium">{ap.id}</TableCell>
                  <TableCell>{ap.supplierName}</TableCell>
                  <TableCell>{ap.invoiceId}</TableCell>
                  <TableCell>{isValid(parseISO(ap.dueDate)) ? format(parseISO(ap.dueDate), 'PP') : ap.dueDate}</TableCell>
                  <TableCell className="text-right">${ap.amountDue.toFixed(2)}</TableCell>
                  <TableCell>
                     <span className={`px-2 py-1 text-xs rounded-full font-medium
                        ${ap.status === 'Paid' ? 'bg-green-100 text-green-700' :
                          ap.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'}`}>
                      {ap.status}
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
                        <DropdownMenuItem onClick={() => alert(`Viewing bill details for ${ap.invoiceId}`)}><FileSpreadsheet className="mr-2 h-4 w-4"/> View Bill Details</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenFormDialog(ap)}><Edit3 className="mr-2 h-4 w-4"/>Edit Bill</DropdownMenuItem>
                        {ap.status !== 'Paid' && <DropdownMenuItem onClick={() => handleMarkAsPaid(ap.id)}><BadgeCheck className="mr-2 h-4 w-4"/>Mark as Paid</DropdownMenuItem>}
                         {ap.status === 'Pending' && <DropdownMenuItem onClick={() => alert(`Scheduling payment for ${ap.invoiceId}`)}><CalendarClock className="mr-2 h-4 w-4"/>Schedule Payment</DropdownMenuItem>}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive hover:!bg-destructive/10" onClick={() => handleOpenDeleteConfirm(ap)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete Bill
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                 <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No payables found.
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

    