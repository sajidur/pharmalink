
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Receipt, PlusCircle, Search, MoreHorizontal, TrendingDown, Filter } from "lucide-react";
import React, { useState } from 'react';
import { DatePicker } from "@/components/ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Expense {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  receiptUrl?: string;
}

const MOCK_EXPENSE_CATEGORIES = ['Rent', 'Utilities', 'Salaries', 'Marketing', 'Supplies', 'Maintenance', 'Other'];

const MOCK_EXPENSES: Expense[] = [
  { id: 'EXP001', date: '2024-07-01', category: 'Rent', description: 'Monthly shop rent', amount: 2000.00 },
  { id: 'EXP002', date: '2024-07-05', category: 'Utilities', description: 'Electricity bill', amount: 150.25 },
  { id: 'EXP003', date: '2024-07-10', category: 'Salaries', description: 'Staff salaries - July Week 1', amount: 1500.00 },
  { id: 'EXP004', date: '2024-07-15', category: 'Marketing', description: 'Online ad campaign', amount: 300.00 },
];


export default function ExpenseManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [expenses, setExpenses] = useState<Expense[]>(MOCK_EXPENSES);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDate, setFilterDate] = useState<Date | undefined>(undefined);


  const filteredExpenses = expenses.filter(expense =>
    (expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
     expense.category.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (filterCategory === 'all' || expense.category === filterCategory) &&
    (!filterDate || expense.date === filterDate.toISOString().split('T')[0])
  );

  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Receipt className="mr-3 h-8 w-8" /> Expense Management
          </h1>
          <p className="text-muted-foreground">Track and manage all business operational expenses.</p>
        </div>
        <Button className="mt-4 sm:mt-0">
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Expense
        </Button>
      </header>

      <Card className="shadow-xl mb-6">
        <CardHeader>
            <CardTitle className="flex items-center"><TrendingDown className="mr-2 text-accent"/> Expense Overview</CardTitle>
             <CardDescription>Summary of recorded expenses based on current filters.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
                <div>
                    <p className="text-sm text-muted-foreground">Total Expenses (Filtered)</p>
                    <p className="text-2xl font-bold">${totalExpenses.toFixed(2)}</p>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Number of Entries (Filtered)</p>
                    <p className="text-2xl font-bold">{filteredExpenses.length}</p>
                </div>
            </div>
        </CardContent>
      </Card>


      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Expense Log</CardTitle>
          <CardDescription>Detailed list of all recorded expenses.</CardDescription>
          <div className="mt-4 flex flex-col sm:flex-row gap-4 items-center">
            <div className="relative flex-grow">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by description or category..."
                className="pl-8 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-muted-foreground" />
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {MOCK_EXPENSE_CATEGORIES.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
            </div>
             <DatePicker date={filterDate} onDateChange={setFilterDate} />
             {filterDate && <Button variant="ghost" size="sm" onClick={() => setFilterDate(undefined)}>Clear Date</Button>}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-center">Receipt</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses.length > 0 ? filteredExpenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell className="font-medium">{expense.id}</TableCell>
                  <TableCell>{expense.date}</TableCell>
                  <TableCell><span className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground">{expense.category}</span></TableCell>
                  <TableCell>{expense.description}</TableCell>
                  <TableCell className="text-right">${expense.amount.toFixed(2)}</TableCell>
                  <TableCell className="text-center">
                    {expense.receiptUrl ? (
                      <Button variant="link" size="sm" asChild><a href={expense.receiptUrl} target="_blank" rel="noopener noreferrer">View</a></Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">N/A</span>
                    )}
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
                        <DropdownMenuItem>Edit Expense</DropdownMenuItem>
                        <DropdownMenuItem>Upload Receipt</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">Delete Expense</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No expenses found for the selected filters.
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
