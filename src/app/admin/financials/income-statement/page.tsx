
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from '@/components/ui/button';
import { TrendingUp, Download } from "lucide-react"; // Using TrendingUp for Income Statement

export default function IncomeStatementPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date()); // Could be a range picker

  // Mock data for P&L
  const revenue = { name: 'Total Revenue', amount: 50000 };
  const cogs = { name: 'Cost of Goods Sold', amount: 20000 };
  const grossProfit = revenue.amount - cogs.amount;
  const operatingExpenses = [
    { name: 'Salaries and Wages', amount: 10000 },
    { name: 'Rent Expense', amount: 5000 },
    { name: 'Utilities Expense', amount: 1000 },
    { name: 'Marketing Expense', amount: 2000 },
  ];
  const totalOperatingExpenses = operatingExpenses.reduce((sum, item) => sum + item.amount, 0);
  const operatingIncome = grossProfit - totalOperatingExpenses;
  const otherIncome = { name: 'Interest Income', amount: 500 }; // Example
  const otherExpenses = { name: 'Interest Expense', amount: 200 }; // Example
  const incomeBeforeTax = operatingIncome + otherIncome.amount - otherExpenses.amount;
  const taxExpense = { name: 'Income Tax Expense (20%)', amount: incomeBeforeTax * 0.20 };
  const netIncome = incomeBeforeTax - taxExpense.amount;

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <TrendingUp className="mr-3 h-8 w-8" /> Income Statement (Profit & Loss)
          </h1>
          <p className="text-muted-foreground">Reports the company's financial performance over a specific period.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center gap-2">
            <DatePicker date={date} onDateChange={setDate} /> {/* Or a range picker */}
            <Button variant="outline"><Download className="mr-2 h-4 w-4"/> Export</Button>
        </div>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Income Statement for the Period Ending {date ? date.toLocaleDateString() : 'N/A'}</CardTitle>
          <CardDescription>Details revenues, expenses, gains, and losses.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Revenue Section */}
          <div className="flex justify-between py-2 border-b">
            <span className="font-medium">{revenue.name}</span>
            <span className="font-medium">${revenue.amount.toFixed(2)}</span>
          </div>
          
          {/* Cost of Goods Sold */}
          <div className="flex justify-between py-2 border-b">
            <span>{cogs.name}</span>
            <span>(${cogs.amount.toFixed(2)})</span>
          </div>

          {/* Gross Profit */}
          <div className="flex justify-between py-2 border-b font-bold text-lg">
            <span>Gross Profit</span>
            <span>${grossProfit.toFixed(2)}</span>
          </div>

          {/* Operating Expenses */}
          <div className="mt-4">
            <h4 className="font-semibold mb-1 text-muted-foreground">Operating Expenses:</h4>
            <ul className="space-y-1 pl-4">
              {operatingExpenses.map(item => (
                <li key={item.name} className="flex justify-between py-1 border-b border-dashed">
                  <span>{item.name}</span>
                  <span>(${item.amount.toFixed(2)})</span>
                </li>
              ))}
              <li className="flex justify-between font-semibold pt-1">
                <span>Total Operating Expenses</span>
                <span>(${totalOperatingExpenses.toFixed(2)})</span>
              </li>
            </ul>
          </div>
          
          {/* Operating Income */}
           <div className="flex justify-between py-2 border-b font-bold">
            <span>Operating Income (EBIT)</span>
            <span>${operatingIncome.toFixed(2)}</span>
          </div>

          {/* Other Income/Expenses */}
           <div className="mt-4">
            <h4 className="font-semibold mb-1 text-muted-foreground">Other Income and Expenses:</h4>
             <ul className="space-y-1 pl-4">
                <li className="flex justify-between py-1 border-b border-dashed">
                  <span>{otherIncome.name}</span>
                  <span>${otherIncome.amount.toFixed(2)}</span>
                </li>
                 <li className="flex justify-between py-1 border-b border-dashed">
                  <span>{otherExpenses.name}</span>
                  <span>(${otherExpenses.amount.toFixed(2)})</span>
                </li>
             </ul>
          </div>

            <div className="flex justify-between py-2 border-b font-semibold">
                <span>Income Before Tax</span>
                <span>${incomeBeforeTax.toFixed(2)}</span>
            </div>
             <div className="flex justify-between py-2 border-b">
                <span>{taxExpense.name}</span>
                <span>(${taxExpense.amount.toFixed(2)})</span>
            </div>


          {/* Net Income */}
          <div className="flex justify-between py-3 border-t-2 font-bold text-xl text-primary mt-4 bg-primary/10 p-3 rounded-md">
            <span>Net Income</span>
            <span className={netIncome >= 0 ? '' : 'text-destructive'}>${netIncome.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>
       <Card className="mt-6 shadow-lg">
        <CardHeader>
            <CardTitle>Note on Income Statement</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">
                The income statement, also known as the profit and loss (P&L) statement, is one of the three important financial statements used for reporting a company's financial performance over a specific accounting period.
                It focuses on the company's revenues and expenses during a particular period.
                This report is a placeholder and uses mock data.
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
