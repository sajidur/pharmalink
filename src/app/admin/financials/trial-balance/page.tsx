
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Scale, Download } from "lucide-react";

export default function TrialBalancePage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());

  // Mock data for demonstration
  const mockTrialBalanceData = [
    { account: 'Cash', debit: 15000.00, credit: 0 },
    { account: 'Accounts Receivable', debit: 5000.00, credit: 0 },
    { account: 'Inventory', debit: 20000.00, credit: 0 },
    { account: 'Equipment', debit: 30000.00, credit: 0 },
    { account: 'Accounts Payable', debit: 0, credit: 7000.00 },
    { account: 'Owner\'s Equity', debit: 0, credit: 58000.00 },
    { account: 'Sales Revenue', debit: 0, credit: 25000.00 },
    { account: 'Rent Expense', debit: 2000.00, credit: 0 },
    { account: 'Utilities Expense', debit: 1000.00, credit: 0 },
  ];

  const totalDebits = mockTrialBalanceData.reduce((sum, item) => sum + item.debit, 0);
  const totalCredits = mockTrialBalanceData.reduce((sum, item) => sum + item.credit, 0);

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Scale className="mr-3 h-8 w-8" /> Trial Balance
          </h1>
          <p className="text-muted-foreground">Shows the balance of all accounts to verify debit and credit equality.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center gap-2">
            <DatePicker date={date} onDateChange={setDate} />
            <Button variant="outline"><Download className="mr-2 h-4 w-4"/> Export</Button>
        </div>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Trial Balance as of {date ? date.toLocaleDateString() : 'N/A'}</CardTitle>
          <CardDescription>
            Ensures that for every debit entry recorded, a corresponding credit entry has been recorded.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account Title</TableHead>
                <TableHead className="text-right">Debit ($)</TableHead>
                <TableHead className="text-right">Credit ($)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTrialBalanceData.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{item.account}</TableCell>
                  <TableCell className="text-right">{item.debit > 0 ? item.debit.toFixed(2) : '-'}</TableCell>
                  <TableCell className="text-right">{item.credit > 0 ? item.credit.toFixed(2) : '-'}</TableCell>
                </TableRow>
              ))}
               <TableRow className="font-bold border-t-2">
                <TableCell>Totals</TableCell>
                <TableCell className="text-right">{totalDebits.toFixed(2)}</TableCell>
                <TableCell className="text-right">{totalCredits.toFixed(2)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          {totalDebits !== totalCredits && (
            <p className="mt-4 text-destructive text-center font-semibold">
              Warning: Debits and Credits do not match!
            </p>
          )}
           {totalDebits === totalCredits && totalDebits > 0 && (
            <p className="mt-4 text-green-600 text-center font-semibold">
              Debits and Credits are balanced.
            </p>
          )}
        </CardContent>
      </Card>
       <Card className="mt-6 shadow-lg">
        <CardHeader>
            <CardTitle>Note on Trial Balance</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">
                The trial balance is a bookkeeping worksheet in which the balance of all ledgers are compiled into debit and credit account column totals that are equal. 
                A company prepares a trial balance periodically, usually at the end of every reporting period. The general purpose of producing a trial balance is to ensure the entries in a company's bookkeeping system are mathematically correct. 
                This report is a placeholder and uses mock data.
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
