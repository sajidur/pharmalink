
"use client";

import React, { useRef } from 'react';
import type { POSCartItem } from '@/app/admin/pos/page'; // Adjusted import path
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import Image from 'next/image';
import { Printer, X } from 'lucide-react';

interface SaleData {
  cart: POSCartItem[];
  customerName?: string;
  subtotal: number;
  tax: number;
  total: number;
  orderId: string;
}

interface InvoiceDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  saleData: SaleData | null;
}

const InvoiceContent: React.FC<{ saleData: SaleData, refProp: React.RefObject<HTMLDivElement> }> = ({ saleData, refProp }) => {
  if (!saleData) return null;

  const { cart, customerName, subtotal, tax, total, orderId } = saleData;
  const currentDate = new Date().toLocaleDateString();

  return (
    <div ref={refProp} className="invoice-container p-4 sm:p-6 text-sm bg-card text-card-foreground rounded-lg">
      {/* Company Info & Invoice Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start mb-6 pb-4 border-b">
        <div className="mb-4 sm:mb-0">
          <Image src="https://placehold.co/150x50.png" alt="Company Logo" width={150} height={50} data-ai-hint="company logo" className="mb-2" />
          <h2 className="text-xl font-semibold text-primary">PharmaLink Inc.</h2>
          <p className="text-xs text-muted-foreground">123 Health St, MedCity, HC 54321</p>
          <p className="text-xs text-muted-foreground">contact@pharmalink.example.com | (555) 123-4567</p>
        </div>
        <div className="text-left sm:text-right">
          <h1 className="text-2xl font-bold text-primary mb-1">INVOICE</h1>
          <p className="text-muted-foreground">Order ID: <span className="font-medium text-foreground">{orderId}</span></p>
          <p className="text-muted-foreground">Date: <span className="font-medium text-foreground">{currentDate}</span></p>
        </div>
      </div>

      {/* Customer Info */}
      {customerName && customerName !== "Walk-in Customer" && (
        <div className="mb-6">
          <h3 className="text-md font-semibold mb-1 text-primary">Bill To:</h3>
          <p className="text-foreground">{customerName}</p>
          {/* Add more customer details here if available */}
        </div>
      )}
       {customerName === "Walk-in Customer" && (
        <div className="mb-6">
          <h3 className="text-md font-semibold mb-1 text-primary">Bill To:</h3>
          <p className="text-foreground">Walk-in Customer</p>
        </div>
      )}


      {/* Items Table */}
      <h3 className="text-md font-semibold mb-2 text-primary">Order Summary:</h3>
      <ScrollArea className="max-h-60 w-full mb-4 border rounded-md">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="p-2 text-left font-medium">Item</th>
              <th className="p-2 text-center font-medium">Qty</th>
              <th className="p-2 text-right font-medium">Unit Price</th>
              <th className="p-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {cart.map((item) => (
              <tr key={item.id} className="border-b last:border-b-0">
                <td className="p-2">{item.name}</td>
                <td className="p-2 text-center">{item.quantity}</td>
                <td className="p-2 text-right">${item.price.toFixed(2)}</td>
                <td className="p-2 text-right">${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>

      {/* Totals Section */}
      <div className="flex justify-end mb-6">
        <div className="w-full sm:w-1/2 md:w-1/3 space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal:</span>
            <span className="font-medium text-foreground">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tax (5%):</span>
            <span className="font-medium text-foreground">${tax.toFixed(2)}</span>
          </div>
          <Separator className="my-1" />
          <div className="flex justify-between text-lg font-bold text-primary">
            <span>Grand Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
      
      <div className="text-center text-xs text-muted-foreground pt-4 border-t">
        <p>Thank you for your business!</p>
        <p>Questions? Email support@pharmalink.example.com</p>
      </div>
    </div>
  );
};


export function InvoiceDialog({ isOpen, onOpenChange, saleData }: InvoiceDialogProps) {
  const invoiceContentRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const contentNode = invoiceContentRef.current;
    if (contentNode) {
      const printWindow = window.open('', '_blank', 'height=700,width=900');
      if (printWindow) {
        printWindow.document.write('<html><head><title>PharmaLink Invoice</title>');
        // Attempt to load Tailwind or global styles (might be restricted by CORS or not load fast enough)
        // For robust printing, dedicated print CSS is better.
        // This basic style ensures some readability.
        printWindow.document.write(`
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; margin: 0; padding: 20px; background-color: #fff; color: #333; }
            .invoice-container { width: 100%; max-width: 800px; margin: auto; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; }
            th, td { border: 1px solid #e2e8f0; padding: 0.5rem; text-align: left; font-size: 0.875rem; }
            th { background-color: #f1f5f9; font-weight: 600; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .font-bold { font-weight: 700; }
            .font-semibold { font-weight: 600; }
            .text-xl { font-size: 1.25rem; }
            .text-2xl { font-size: 1.5rem; }
            .text-primary { color: #2563eb; } /* Example primary color, adjust as needed */
            .text-muted-foreground { color: #64748b; }
            .text-foreground { color: #0f172a; }
            .mb-1 { margin-bottom: 0.25rem; }
            .mb-2 { margin-bottom: 0.5rem; }
            .mb-4 { margin-bottom: 1rem; }
            .mb-6 { margin-bottom: 1.5rem; }
            .pb-4 { padding-bottom: 1rem; }
            .pt-4 { padding-top: 1rem; }
            .p-2 { padding: 0.5rem; }
            .p-4 { padding: 1rem; }
            .border-b { border-bottom-width: 1px; border-color: #e2e8f0; }
            .border-t { border-top-width: 1px; border-color: #e2e8f0; }
            .border { border-width: 1px; border-color: #e2e8f0; }
            .rounded-md { border-radius: 0.375rem; }
            .rounded-lg { border-radius: 0.5rem; }
            .flex { display: flex; }
            .flex-col { flex-direction: column; }
            .sm\\:flex-row { } @media (min-width: 640px) { .sm\\:flex-row { flex-direction: row; } }
            .justify-between { justify-content: space-between; }
            .justify-end { justify-content: flex-end; }
            .items-start { align-items: flex-start; }
            .sm\\:text-right { } @media (min-width: 640px) { .sm\\:text-right { text-align: right; } }
            .w-full { width: 100%; }
            .sm\\:w-1\\/2 { } @media (min-width: 640px) { .sm\\:w-1\\/2 { width: 50%; } }
            .md\\:w-1\\/3 { } @media (min-width: 768px) { .md\\:w-1\\/3 { width: 33.333333%; } }
            .space-y-1 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.25rem; margin-bottom: 0.25rem; }
            .bg-muted\\/50 { background-color: rgba(241, 245, 249, 0.5); } /* Example muted color */
            img { max-width: 100%; height: auto; }
             @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              @page { margin: 20mm; size: a4; } /* Common A4 size with margins */
              button { display: none !important; } /* Hide buttons in print view */
            }
          </style>
        `);
        printWindow.document.write('</head><body>');
        printWindow.document.write(contentNode.innerHTML);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        
        // Timeout to ensure content is rendered before printing
        setTimeout(() => {
          printWindow.focus(); // Required for some browsers
          printWindow.print();
          printWindow.close();
        }, 250);
      }
    }
  };


  if (!saleData) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-4 sm:p-6 border-b">
          <DialogTitle className="text-xl">Sale Invoice (Order: {saleData.orderId})</DialogTitle>
          <DialogDescription>
            Review the details of the completed sale. You can print this invoice.
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="flex-grow overflow-y-auto">
          <InvoiceContent saleData={saleData} refProp={invoiceContentRef} />
        </ScrollArea>
        
        <DialogFooter className="p-4 sm:p-6 border-t bg-muted/50">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="mr-2 h-4 w-4" /> Close
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" /> Print Invoice
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Minimal POSCartItem definition to satisfy the component
// Ensure this aligns with your actual POSCartItem type in pos/page.tsx
export interface POSCartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  stock: number;
  imageUrl: string;
  dataAiHint?: string;
}
