
"use client";

import React, { useState } from 'react';
import type { CompletedSaleData } from '@/types';
import { MOCK_COMPLETED_SALES } from '@/lib/constants';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { FileArchive, MoreHorizontal, Eye, Edit, Trash2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { InvoiceDialog } from '@/components/pos/invoice-dialog'; // Import the InvoiceDialog

export default function SalesInvoicesPage() {
  const [invoices, setInvoices] = useState<CompletedSaleData[]>(MOCK_COMPLETED_SALES);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [selectedInvoiceForView, setSelectedInvoiceForView] = useState<CompletedSaleData | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState<CompletedSaleData | null>(null);
  
  const { toast } = useToast();

  const handleViewInvoice = (invoice: CompletedSaleData) => {
    setSelectedInvoiceForView(invoice);
    setIsInvoiceDialogOpen(true);
  };

  const handleOpenDeleteConfirm = (invoice: CompletedSaleData) => {
    setInvoiceToDelete(invoice);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteInvoice = () => {
    if (invoiceToDelete) {
      setInvoices(prev => prev.filter(inv => inv.orderId !== invoiceToDelete.orderId));
      // Also remove from MOCK_COMPLETED_SALES if it's intended to be a global mock source
      const indexInMock = MOCK_COMPLETED_SALES.findIndex(inv => inv.orderId === invoiceToDelete.orderId);
      if (indexInMock > -1) {
        MOCK_COMPLETED_SALES.splice(indexInMock, 1);
      }
      toast({ title: `Invoice ${invoiceToDelete.orderId} deleted.` });
      setIsDeleteConfirmOpen(false);
      setInvoiceToDelete(null);
    }
  };

  const handleModifyInvoice = (invoice: CompletedSaleData) => {
    // For now, "Modify" will behave like "View".
    // True modification (e.g., reloading POS) is a more complex feature.
    handleViewInvoice(invoice);
    toast({ title: "Modify Invoice", description: "Viewing invoice details. Full POS reload for modification is a future feature." });
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
          <FileArchive className="mr-3 h-8 w-8" /> Sales Invoices
        </h1>
        <p className="text-muted-foreground">View and manage all completed sales invoices.</p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Invoice List</CardTitle>
          <CardDescription>Total {invoices.length} invoices recorded.</CardDescription>
          {/* Add search/filter capabilities here later */}
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Total Amount</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    No invoices found.
                  </TableCell>
                </TableRow>
              )}
              {invoices.map(invoice => (
                <TableRow key={invoice.orderId}>
                  <TableCell className="font-medium">{invoice.orderId}</TableCell>
                  <TableCell>{invoice.customerName || 'N/A'}</TableCell>
                  <TableCell>{format(parseISO(invoice.saleDate), 'PPpp')}</TableCell>
                  <TableCell className="text-right">${invoice.total.toFixed(2)}</TableCell>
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
                        <DropdownMenuItem onClick={() => handleViewInvoice(invoice)}>
                          <Eye className="mr-2 h-4 w-4" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleModifyInvoice(invoice)}>
                          <Edit className="mr-2 h-4 w-4" /> Modify (View)
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-destructive hover:!bg-destructive/10" 
                          onClick={() => handleOpenDeleteConfirm(invoice)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete Invoice
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedInvoiceForView && (
        <InvoiceDialog
          isOpen={isInvoiceDialogOpen}
          onOpenChange={setIsInvoiceDialogOpen}
          saleData={selectedInvoiceForView}
        />
      )}

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete invoice &quot;{invoiceToDelete?.orderId}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setInvoiceToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteInvoice} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
