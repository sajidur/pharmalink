
"use client";

import React, { useRef } from 'react'; // Added useRef
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from '@/components/ui/button';
import { Landmark, Download } from "lucide-react";

export default function BalanceSheetPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const balanceSheetContentRef = useRef<HTMLDivElement>(null); // Ref for the content to print

  // Mock data
  const assets = [
    { name: 'Cash', amount: 15000 },
    { name: 'Accounts Receivable', amount: 5000 },
    { name: 'Inventory', amount: 20000 },
    { name: 'Equipment', amount: 30000 },
  ];
  const liabilities = [
    { name: 'Accounts Payable', amount: 7000 },
    { name: 'Short-term Loan', amount: 5000 },
  ];
  const equity = [
    { name: 'Owner\'s Equity', amount: 58000 },
  ];

  const totalAssets = assets.reduce((sum, item) => sum + item.amount, 0);
  const totalLiabilities = liabilities.reduce((sum, item) => sum + item.amount, 0);
  const totalEquity = equity.reduce((sum, item) => sum + item.amount, 0);
  const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;

  const handlePrint = () => {
    const contentNode = balanceSheetContentRef.current;
    if (contentNode) {
      const printWindow = window.open('', '_blank', 'height=800,width=1000');
      if (printWindow) {
        printWindow.document.write('<html><head><title>PharmaLink - Balance Sheet</title>');
        
        const styles = `
          <style>
            body { font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif; margin: 20px; color: #0f172a; }
            .print-container { width: 100%; max-width: 800px; margin: auto; }
            h1, h2, h3, h4 { color: #20799D; } /* Primary color for headings */
            h1 { font-size: 1.5rem; margin-bottom: 1rem; }
            h3 { font-size: 1.25rem; margin-bottom: 0.5rem; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.25rem;}
            ul { list-style: none; padding: 0; margin:0; }
            li { display: flex; justify-content: space-between; padding: 0.5rem 0.25rem; border-bottom: 1px solid #f1f5f9; }
            li:last-child { border-bottom: none; }
            .font-bold { font-weight: 700; }
            .text-lg { font-size: 1.125rem; }
            .text-xl { font-size: 1.25rem; }
            .bg-muted\\/50 { background-color: #f8fafc; }
            .rounded-md { border-radius: 0.375rem; }
            .p-2 { padding: 0.5rem; }
            .mt-4 { margin-top: 1rem; }
            .pt-4 { padding-top: 1rem; }
            .border-t-2 { border-top-width: 2px; border-color: #e2e8f0; }
            .text-primary { color: #20799D; }
            .bg-primary\\/10 { background-color: rgba(32, 121, 157, 0.1); }
            .text-destructive { color: #ef4444; }
            .text-green-600 { color: #16a34a; }
            .text-center { text-align: center; }
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              button, .no-print { display: none !important; }
              @page { margin: 15mm; size: a4; }
            }
          </style>
        `;
        printWindow.document.write(styles);
        printWindow.document.write('</head><body><div class="print-container">');
        printWindow.document.write(contentNode.innerHTML);
        printWindow.document.write('</div></body></html>');
        printWindow.document.close();
        
        setTimeout(() => {
          printWindow.focus();
          printWindow.print();
        }, 250);
      }
    }
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Landmark className="mr-3 h-8 w-8" /> Balance Sheet
          </h1>
          <p className="text-muted-foreground">A snapshot of the company's financial health at a specific point in time.</p>
        </div>
         <div className="mt-4 sm:mt-0 flex items-center gap-2">
            <DatePicker date={date} onDateChange={setDate} />
            <Button variant="outline" onClick={handlePrint}><Download className="mr-2 h-4 w-4"/> Export/Print</Button>
        </div>
      </header>

      <Card className="shadow-xl" ref={balanceSheetContentRef}> {/* Added ref here */}
        <CardHeader>
          <CardTitle>Balance Sheet as of {date ? date.toLocaleDateString() : 'N/A'}</CardTitle>
          <CardDescription>Assets = Liabilities + Equity</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold mb-2 text-accent">Assets</h3>
            <ul className="space-y-1">
              {assets.map(item => (
                <li key={item.name} className="flex justify-between p-2 border-b">
                  <span>{item.name}</span>
                  <span>${item.amount.toFixed(2)}</span>
                </li>
              ))}
              <li className="flex justify-between p-2 font-bold text-lg bg-muted/50 rounded-b-md">
                <span>Total Assets</span>
                <span>${totalAssets.toFixed(2)}</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-2 text-accent">Liabilities</h3>
             <ul className="space-y-1">
              {liabilities.map(item => (
                <li key={item.name} className="flex justify-between p-2 border-b">
                  <span>{item.name}</span>
                  <span>${item.amount.toFixed(2)}</span>
                </li>
              ))}
              <li className="flex justify-between p-2 font-bold text-lg bg-muted/50 rounded-b-md">
                <span>Total Liabilities</span>
                <span>${totalLiabilities.toFixed(2)}</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-2 text-accent">Equity</h3>
            <ul className="space-y-1">
              {equity.map(item => (
                <li key={item.name} className="flex justify-between p-2 border-b">
                  <span>{item.name}</span>
                  <span>${item.amount.toFixed(2)}</span>
                </li>
              ))}
              <li className="flex justify-between p-2 font-bold text-lg bg-muted/50 rounded-b-md">
                <span>Total Equity</span>
                <span>${totalEquity.toFixed(2)}</span>
              </li>
            </ul>
          </div>
          
          <div className="border-t-2 pt-4 mt-4">
             <div className="flex justify-between p-2 font-bold text-xl text-primary bg-primary/10 rounded-md">
                <span>Total Liabilities & Equity</span>
                <span>${totalLiabilitiesAndEquity.toFixed(2)}</span>
            </div>
             {totalAssets !== totalLiabilitiesAndEquity && (
                <p className="mt-4 text-destructive text-center font-semibold">
                Warning: Assets do not equal Liabilities + Equity! Check your accounting entries.
                </p>
            )}
             {totalAssets === totalLiabilitiesAndEquity && totalAssets > 0 && (
                <p className="mt-4 text-green-600 text-center font-semibold">
                Balance Sheet is balanced (Assets = Liabilities + Equity).
                </p>
            )}
          </div>
        </CardContent>
      </Card>
       <Card className="mt-6 shadow-lg">
        <CardHeader>
            <CardTitle>Note on Balance Sheet</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">
                The balance sheet is a financial statement that reports a company's assets, liabilities, and shareholder equity at a specific point in time. 
                It provides a basis for computing rates of return and evaluating its capital structure. It is a financial statement that provides a snapshot of what a company owns and owes, as well as the amount invested by shareholders.
                This report is a placeholder and uses mock data.
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
