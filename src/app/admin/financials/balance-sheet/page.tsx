
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from '@/components/ui/button';
import { Landmark, Download } from "lucide-react"; // Using Landmark for Balance Sheet

export default function BalanceSheetPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());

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
            <Button variant="outline"><Download className="mr-2 h-4 w-4"/> Export</Button>
        </div>
      </header>

      <Card className="shadow-xl">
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
