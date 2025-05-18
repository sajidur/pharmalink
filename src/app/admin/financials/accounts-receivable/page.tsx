
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DollarSign, UserCheck, Search, MoreHorizontal, FileText, PlusCircle } from "lucide-react";
import React, { useState } from 'react';

interface Receivable {
  id: string;
  customerName: string;
  invoiceId: string;
  dueDate: string;
  amountDue: number;
  status: 'Pending' | 'Paid' | 'Overdue';
}

const MOCK_RECEIVABLES: Receivable[] = [
  { id: 'AR001', customerName: 'Alice Wonderland', invoiceId: 'INV00123', dueDate: '2024-08-15', amountDue: 150.75, status: 'Pending' },
  { id: 'AR002', customerName: 'Bob The Builder', invoiceId: 'INV00124', dueDate: '2024-07-20', amountDue: 75.00, status: 'Paid' },
  { id: 'AR003', customerName: 'Charlie Brown', invoiceId: 'INV00120', dueDate: '2024-06-30', amountDue: 220.50, status: 'Overdue' },
];

export default function AccountsReceivablePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [receivables, setReceivables] = useState<Receivable[]>(MOCK_RECEIVABLES);

  const filteredReceivables = receivables.filter(ar =>
    ar.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ar.invoiceId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <UserCheck className="mr-3 h-8 w-8" /> Accounts Receivable
          </h1>
          <p className="text-muted-foreground">Track and manage customer payments and outstanding dues.</p>
        </div>
         <Button className="mt-4 sm:mt-0">
            <PlusCircle className="mr-2 h-4 w-4" /> Add Manual Invoice/Due
        </Button>
      </header>

      <div className="grid gap-6 md:grid-cols-3 mb-6">
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$
              {receivables.filter(r => r.status === 'Pending' || r.status === 'Overdue').reduce((sum, r) => sum + r.amountDue, 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Across all pending and overdue invoices.</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Overdue</CardTitle>
            <DollarSign className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">$
              {receivables.filter(r => r.status === 'Overdue').reduce((sum, r) => sum + r.amountDue, 0).toFixed(2)}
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
              {/* Mock paid this month */}
              {(75.00).toFixed(2)} 
            </div>
            <p className="text-xs text-muted-foreground">Based on mock data for now.</p>
          </CardContent>
        </Card>
      </div>


      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Customer Dues Ledger</CardTitle>
          <CardDescription>Overview of all outstanding and paid customer invoices.</CardDescription>
           <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by Customer or Invoice ID..."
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
                <TableHead>AR ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Invoice ID</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Amount Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReceivables.length > 0 ? filteredReceivables.map((ar) => (
                <TableRow key={ar.id}>
                  <TableCell className="font-medium">{ar.id}</TableCell>
                  <TableCell>{ar.customerName}</TableCell>
                  <TableCell>{ar.invoiceId}</TableCell>
                  <TableCell>{ar.dueDate}</TableCell>
                  <TableCell className="text-right">${ar.amountDue.toFixed(2)}</TableCell>
                  <TableCell>
                     <span className={`px-2 py-1 text-xs rounded-full font-medium
                        ${ar.status === 'Paid' ? 'bg-green-100 text-green-700' :
                          ar.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'}`}>
                      {ar.status}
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
                        <DropdownMenuItem><FileText className="mr-2 h-4 w-4" /> View Invoice</DropdownMenuItem>
                        {ar.status !== 'Paid' && <DropdownMenuItem>Mark as Paid</DropdownMenuItem>}
                        {ar.status === 'Pending' && <DropdownMenuItem>Send Reminder</DropdownMenuItem>}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Record Payment</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                 <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No receivables found.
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
