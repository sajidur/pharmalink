
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from '@/components/ui/button';
import { ArrowLeftRight, Download } from "lucide-react"; // Using ArrowLeftRight for Cash Flow

export default function CashFlowPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date()); // Could be a range picker too

  const mockCashFlow = {
    operatingActivities: [
      { name: 'Cash received from customers', amount: 25000 },
      { name: 'Cash paid to suppliers', amount: -10000 },
      { name: 'Cash paid for operating expenses', amount: -5000 },
    ],
    investingActivities: [
      { name: 'Purchase of equipment', amount: -2000 },
    ],
    financingActivities: [
      { name: 'Proceeds from loan', amount: 3000 },
      { name: 'Owner contributions', amount: 1000 },
    ],
  };

  const netCashFromOperating = mockCashFlow.operatingActivities.reduce((sum, item) => sum + item.amount, 0);
  const netCashFromInvesting = mockCashFlow.investingActivities.reduce((sum, item) => sum + item.amount, 0);
  const netCashFromFinancing = mockCashFlow.financingActivities.reduce((sum, item) => sum + item.amount, 0);
  const netIncreaseInCash = netCashFromOperating + netCashFromInvesting + netCashFromFinancing;
  const cashAtBeginning = 5000; // Mock
  const cashAtEnd = cashAtBeginning + netIncreaseInCash;


  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <ArrowLeftRight className="mr-3 h-8 w-8" /> Cash Flow Statement
          </h1>
          <p className="text-muted-foreground">Tracks the movement of cash both into and out of the company.</p>
        </div>
         <div className="mt-4 sm:mt-0 flex items-center gap-2">
            <DatePicker date={date} onDateChange={setDate} /> {/* Or a range picker */}
            <Button variant="outline"><Download className="mr-2 h-4 w-4"/> Export</Button>
        </div>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Cash Flow Statement for the Period Ending {date ? date.toLocaleDateString() : 'N/A'}</CardTitle>
          <CardDescription>Summarizes cash inflows and outflows.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Operating Activities */}
          <div>
            <h3 className="text-lg font-semibold mb-2 text-accent">Cash Flows from Operating Activities</h3>
            <ul className="space-y-1 pl-4">
              {mockCashFlow.operatingActivities.map(item => (
                <li key={item.name} className="flex justify-between py-1 border-b">
                  <span>{item.name}</span>
                  <span className={item.amount >= 0 ? 'text-green-600' : 'text-destructive'}>
                    {item.amount >= 0 ? '+' : ''}${Math.abs(item.amount).toFixed(2)}
                  </span>
                </li>
              ))}
              <li className="flex justify-between font-bold pt-2">
                <span>Net Cash from Operating Activities</span>
                <span className={netCashFromOperating >= 0 ? 'text-green-700' : 'text-destructive'}>
                    {netCashFromOperating >= 0 ? '+' : ''}${Math.abs(netCashFromOperating).toFixed(2)}
                </span>
              </li>
            </ul>
          </div>

          {/* Investing Activities */}
           <div>
            <h3 className="text-lg font-semibold mb-2 mt-4 text-accent">Cash Flows from Investing Activities</h3>
            <ul className="space-y-1 pl-4">
              {mockCashFlow.investingActivities.map(item => (
                <li key={item.name} className="flex justify-between py-1 border-b">
                  <span>{item.name}</span>
                  <span className={item.amount >= 0 ? 'text-green-600' : 'text-destructive'}>
                    {item.amount >= 0 ? '+' : ''}${Math.abs(item.amount).toFixed(2)}
                  </span>
                </li>
              ))}
              <li className="flex justify-between font-bold pt-2">
                <span>Net Cash from Investing Activities</span>
                 <span className={netCashFromInvesting >= 0 ? 'text-green-700' : 'text-destructive'}>
                    {netCashFromInvesting >= 0 ? '+' : ''}${Math.abs(netCashFromInvesting).toFixed(2)}
                </span>
              </li>
            </ul>
          </div>

          {/* Financing Activities */}
           <div>
            <h3 className="text-lg font-semibold mb-2 mt-4 text-accent">Cash Flows from Financing Activities</h3>
            <ul className="space-y-1 pl-4">
              {mockCashFlow.financingActivities.map(item => (
                <li key={item.name} className="flex justify-between py-1 border-b">
                  <span>{item.name}</span>
                  <span className={item.amount >= 0 ? 'text-green-600' : 'text-destructive'}>
                    {item.amount >= 0 ? '+' : ''}${Math.abs(item.amount).toFixed(2)}
                  </span>
                </li>
              ))}
              <li className="flex justify-between font-bold pt-2">
                <span>Net Cash from Financing Activities</span>
                 <span className={netCashFromFinancing >= 0 ? 'text-green-700' : 'text-destructive'}>
                    {netCashFromFinancing >= 0 ? '+' : ''}${Math.abs(netCashFromFinancing).toFixed(2)}
                </span>
              </li>
            </ul>
          </div>

          {/* Summary */}
          <div className="border-t-2 pt-4 mt-4">
            <div className="flex justify-between font-bold text-md">
                <span>Net Increase (Decrease) in Cash</span>
                <span className={netIncreaseInCash >= 0 ? 'text-green-700' : 'text-destructive'}>
                    {netIncreaseInCash >= 0 ? '+' : ''}${Math.abs(netIncreaseInCash).toFixed(2)}
                </span>
            </div>
            <div className="flex justify-between text-md">
                <span>Cash at Beginning of Period</span>
                <span>${cashAtBeginning.toFixed(2)}</span>
            </div>
             <div className="flex justify-between font-bold text-lg text-primary mt-2 pt-2 border-t">
                <span>Cash at End of Period</span>
                <span>${cashAtEnd.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
       <Card className="mt-6 shadow-lg">
        <CardHeader>
            <CardTitle>Note on Cash Flow Statement</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">
                The statement of cash flows, or the cash flow statement, is a financial statement that summarizes the amount of cash and cash equivalents entering and leaving a company.
                It measures how well a company manages its cash position, meaning how well the company generates cash to pay its debt obligations and fund its operating expenses.
                The cash flow statement complements the balance sheet and income statement and is a mandatory part of a company's financial reports.
                This report is a placeholder and uses mock data.
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
