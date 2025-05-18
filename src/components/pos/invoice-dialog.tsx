
"use client";

import React, { useRef } from 'react';
import type { POSCartItem } from '@/app/admin/pos/page'; 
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
  discountApplied: number;
  discountAmount: number;
  taxableAmount: number;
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

  const { cart, customerName, subtotal, discountApplied, discountAmount, taxableAmount, tax, total, orderId } = saleData;
  const currentDate = new Date().toLocaleDateString();
  const taxRatePercentage = taxableAmount > 0 ? (tax / taxableAmount * 100) : 0;


  return (
    <div ref={refProp} className="invoice-container p-4 sm:p-6 text-sm bg-card text-card-foreground rounded-lg">
      <div className="flex flex-col sm:flex-row justify-between items-start mb-6 pb-4 border-b">
        <div className="mb-4 sm:mb-0">
          <Image src="https://placehold.co/150x50.png" alt="Company Logo" width={150} height={50} data-ai-hint="company logo" className="mb-2" />
          <h2 className="text-xl font-semibold text-primary">Your Shop Name Here</h2>
          <p className="text-xs text-muted-foreground">123 Main Street, Anytown, ST 12345</p>
          <p className="text-xs text-muted-foreground">your.email@example.com | (555) 000-1111</p>
        </div>
        <div className="text-left sm:text-right">
          <h1 className="text-2xl font-bold text-primary mb-1">INVOICE</h1>
          <p className="text-muted-foreground">Order ID: <span className="font-medium text-foreground">{orderId}</span></p>
          <p className="text-muted-foreground">Date: <span className="font-medium text-foreground">{currentDate}</span></p>
        </div>
      </div>

      {customerName && (
        <div className="mb-6">
          <h3 className="text-md font-semibold mb-1 text-primary">Bill To:</h3>
          <p className="text-foreground">{customerName}</p>
        </div>
      )}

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
                <td className="p-2">{item.name} {item.unit ? <span className="text-xs text-muted-foreground">({item.unit})</span> : ''}</td>
                <td className="p-2 text-center">{item.quantity}</td>
                <td className="p-2 text-right">${item.price.toFixed(2)}</td>
                <td className="p-2 text-right">${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>

      <div className="flex justify-end mb-6">
        <div className="w-full sm:w-1/2 md:w-2/5 space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal:</span>
            <span className="font-medium text-foreground">${subtotal.toFixed(2)}</span>
          </div>
          {discountApplied > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Discount ({discountApplied}%):</span>
              <span className="font-medium text-destructive">-${discountAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Taxable Amount:</span>
            <span className="font-medium text-foreground">${taxableAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tax ({taxRatePercentage.toFixed(0)}%):</span>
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
        <p>Questions? Email your.email@example.com</p>
      </div>
    </div>
  );
};

export function InvoiceDialog({ isOpen, onOpenChange, saleData }: InvoiceDialogProps) {
  const invoiceContentRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const contentNode = invoiceContentRef.current;
    if (contentNode) {
      const printWindow = window.open('', '_blank', 'height=800,width=1000');
      if (printWindow) {
        printWindow.document.write('<html><head><title>PharmaLink Invoice</title></head><body></body></html>');
        printWindow.document.close(); // Close the document for writing before DOM manipulation

        const cssRules = `
            body { font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"; margin: 0; padding: 20px; background-color: #fff; color: #0f172a; }
            .invoice-container { width: 100%; max-width: 800px; margin: auto; font-size: 0.875rem; line-height: 1.25rem; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; }
            th, td { border: 1px solid #e2e8f0; padding: 0.5rem; text-align: left; }
            th { background-color: #f8fafc; font-weight: 600; } /* Using Tailwind 'slate-50' equivalent for muted/50 */
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .font-bold { font-weight: 700; }
            .font-semibold { font-weight: 600; }
            .text-xl { font-size: 1.25rem; line-height: 1.75rem; }
            .text-2xl { font-size: 1.5rem; line-height: 2rem; }
            .text-primary { color: #2563eb; } /* Adjust to your theme's primary HSL */
            .text-muted-foreground { color: #64748b; }
            .text-foreground { color: #0f172a; }
            .text-destructive { color: #ef4444; } /* Adjust to your theme's destructive HSL */
            .mb-1 { margin-bottom: 0.25rem; } .mb-2 { margin-bottom: 0.5rem; } .mb-4 { margin-bottom: 1rem; } .mb-6 { margin-bottom: 1.5rem; }
            .pb-4 { padding-bottom: 1rem; } .pt-4 { padding-top: 1rem; }
            .p-2 { padding: 0.5rem; } .p-4 { padding: 1rem; } .sm\\:p-6 { padding: 1.5rem; }
            .border-b { border-bottom-width: 1px; border-color: #e2e8f0; }
            .border-t { border-top-width: 1px; border-color: #e2e8f0; }
            .border { border-width: 1px; border-color: #e2e8f0; }
            .rounded-md { border-radius: 0.375rem; } .rounded-lg { border-radius: 0.5rem; }
            .flex { display: flex; } .flex-col { flex-direction: column; } 
            .sm\\:flex-row { flex-direction: column; } @media (min-width: 640px) { .sm\\:flex-row { flex-direction: row; } }
            .justify-between { justify-content: space-between; } .justify-end { justify-content: flex-end; }
            .items-start { align-items: flex-start; }
            .sm\\:text-right { text-align: left; } @media (min-width: 640px) { .sm\\:text-right { text-align: right; } }
            .w-full { width: 100%; }
            .sm\\:w-1\\/2 { width: 100%; } @media (min-width: 640px) { .sm\\:w-1\\/2 { width: 50%; } }
            .md\\:w-2\\/5 { width: 100%; } @media (min-width: 768px) { .md\\:w-2\\/5 { width: 40%; } }
            .space-y-1 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.25rem; margin-bottom: 0.25rem; }
            .bg-muted\\/50 { background-color: #f8fafc; }
            .bg-card { background-color: #ffffff; }
            .text-card-foreground { color: #0f172a; }
            img { max-width: 100%; height: auto; }
             @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              @page { margin: 15mm; size: a4; }
              button, .no-print { display: none !important; }
            }
        `;
        
        const styleEl = printWindow.document.createElement('style');
        styleEl.textContent = cssRules;
        printWindow.document.head.appendChild(styleEl);
        
        printWindow.document.body.innerHTML = contentNode.innerHTML;
        
        setTimeout(() => {
          printWindow.focus();
          printWindow.print();
          // Consider not closing automatically to allow user to save as PDF from print preview
          // printWindow.close(); 
        }, 250); // Timeout to ensure content is rendered before printing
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
          <Button variant="outline" onClick={() => onOpenChange(false)} className="no-print">
            <X className="mr-2 h-4 w-4" /> Close
          </Button>
          <Button onClick={handlePrint} className="no-print">
            <Printer className="mr-2 h-4 w-4" /> Print Invoice
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export interface POSCartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  stock: number;
  imageUrl: string;
  unit?: string; 
  dataAiHint?: string;
}
    

    