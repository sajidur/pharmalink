
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DollarSign, Truck, Search, MoreHorizontal, FileSpreadsheet, PlusCircle } from "lucide-react";
import React, { useState } from 'react';

interface Payable {
  id: string;
  supplierName: string;
  invoiceId: string;
  dueDate: string;
  amountDue: number;
  status: 'Pending' | 'Paid' | 'Overdue';
}

const MOCK_PAYABLES: Payable[] = [
  { id: 'AP001', supplierName: 'PharmaSupply Co.', invoiceId: 'PSINV789', dueDate: '2024-08-10', amountDue: 1250.00, status: 'Pending' },
  { id: 'AP002', supplierName: 'MediSource Inc.', invoiceId: 'MSINV456', dueDate: '2024-07-28', amountDue: 875.50, status: 'Paid' },
  { id: 'AP003', supplierName: 'NutriLife Ltd.', invoiceId: 'NLINV123', dueDate: '2024-07-01', amountDue: 300.75, status: 'Overdue' },
];


export default function AccountsPayablePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [payables, setPayables] = useState<Payable[]>(MOCK_PAYABLES);

  const filteredPayables = payables.filter(ap =>
    ap.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ap.invoiceId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Truck className="mr-3 h-8 w-8" /> Accounts Payable
          </h1>
          <p className="text-muted-foreground">Track and manage payments to suppliers.</p>
        </div>
        <Button className="mt-4 sm:mt-0">
            <PlusCircle className="mr-2 h-4 w-4" /> Add Supplier Bill
        </Button>
      </header>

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
                {/* Mock paid this month */}
                {(875.50).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Based on mock data for now.</p>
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
                  <TableCell>{ap.dueDate}</TableCell>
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
                        <DropdownMenuItem><FileSpreadsheet className="mr-2 h-4 w-4"/> View Bill Details</DropdownMenuItem>
                        {ap.status !== 'Paid' && <DropdownMenuItem>Mark as Paid</DropdownMenuItem>}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Record Payment</DropdownMenuItem>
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
