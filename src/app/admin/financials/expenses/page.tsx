
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Receipt, PlusCircle, Search, MoreHorizontal, TrendingDown, Filter, Edit3, UploadCloud, Trash2 } from "lucide-react"; // Changed Edit2 to Edit3
import { useForm, type SubmitHandler, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DatePicker } from "@/components/ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, parseISO, isValid } from 'date-fns';

interface Expense {
  id: string;
  date: string; // ISO string for date
  category: string;
  description: string;
  amount: number;
  receiptUrl?: string;
}

const MOCK_EXPENSE_CATEGORIES_INITIAL = ['Rent', 'Utilities', 'Salaries', 'Marketing', 'Supplies', 'Maintenance', 'Other'];

const MOCK_EXPENSES_INITIAL: Expense[] = [
  { id: 'EXP001', date: '2024-07-01', category: 'Rent', description: 'Monthly shop rent', amount: 2000.00 },
  { id: 'EXP002', date: '2024-07-05', category: 'Utilities', description: 'Electricity bill', amount: 150.25 },
  { id: 'EXP003', date: '2024-07-10', category: 'Salaries', description: 'Staff salaries - July Week 1', amount: 1500.00 },
  { id: 'EXP004', date: '2024-07-15', category: 'Marketing', description: 'Online ad campaign', amount: 300.00 },
];

const expenseSchema = z.object({
  date: z.date({ required_error: "Date is required." }),
  category: z.string().min(1, "Please select or add a category"),
  newCategoryName: z.string().optional(),
  description: z.string().min(3, "Description must be at least 3 characters"),
  amount: z.coerce.number().positive("Amount must be a positive number"),
  receiptUrl: z.string().url("Must be a valid URL if provided").optional().or(z.literal('')),
}).refine(data => {
  if (data.category === 'add_new_category' && (!data.newCategoryName || data.newCategoryName.trim().length < 2)) {
    return false;
  }
  return true;
}, {
  message: "New category name must be at least 2 characters if adding new.",
  path: ["newCategoryName"],
});

type ExpenseFormData = z.infer<typeof expenseSchema>;

export default function ExpenseManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [expenses, setExpenses] = useState<Expense[]>(MOCK_EXPENSES_INITIAL);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDate, setFilterDate] = useState<Date | undefined>(undefined);
  
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);

  const [availableCategories, setAvailableCategories] = useState<string[]>(MOCK_EXPENSE_CATEGORIES_INITIAL);
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);

  const { register, handleSubmit, reset, control, watch, setValue, formState: { errors } } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { date: new Date(), category: '', newCategoryName: '', description: '', amount: 0, receiptUrl: '' }
  });

  const watchDialogCategory = watch("category");

  useEffect(() => {
    setAvailableCategories(prev => Array.from(new Set([...MOCK_EXPENSE_CATEGORIES_INITIAL, ...expenses.map(exp => exp.category)])).sort());
  }, [expenses]);

  useEffect(() => {
    if (editingExpense) {
      setValue("date", parseISO(editingExpense.date));
      setValue("category", editingExpense.category);
      setValue("description", editingExpense.description);
      setValue("amount", editingExpense.amount);
      setValue("receiptUrl", editingExpense.receiptUrl || '');
      setValue("newCategoryName", ''); // Reset
      if (!availableCategories.includes(editingExpense.category)) { // Ensure editing category is in list
        setAvailableCategories(prev => Array.from(new Set([...prev, editingExpense.category])).sort());
      }
    } else {
      reset({ date: new Date(), category: '', newCategoryName: '', description: '', amount: 0, receiptUrl: '' });
    }
  }, [editingExpense, setValue, reset, availableCategories]);

  useEffect(() => {
    if (watchDialogCategory === 'add_new_category') {
      setIsAddingNewCategory(true);
    } else {
      setIsAddingNewCategory(false);
      if(!editingExpense || watchDialogCategory !== editingExpense.category) {
        setValue('newCategoryName', ''); 
      }
    }
  }, [watchDialogCategory, setValue, editingExpense]);

  const filteredExpenses = expenses.filter(expense =>
    (expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
     expense.category.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (filterCategory === 'all' || expense.category === filterCategory) &&
    (!filterDate || expense.date === format(filterDate, 'yyyy-MM-dd'))
  );

  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const handleOpenFormDialog = (expense: Expense | null = null) => {
    setEditingExpense(expense);
    setIsExpenseFormOpen(true);
  };

  const handleCloseFormDialog = () => {
    setIsExpenseFormOpen(false);
    setEditingExpense(null);
    reset();
    setIsAddingNewCategory(false);
  };

  const handleFormSubmit: SubmitHandler<ExpenseFormData> = (data) => {
    let finalCategory = data.category;
    if (data.category === 'add_new_category' && data.newCategoryName) {
      finalCategory = data.newCategoryName.trim();
      if (!availableCategories.includes(finalCategory)) {
        setAvailableCategories(prev => [...prev, finalCategory].sort());
      }
    }

    const expenseEntryBase = {
      date: format(data.date, 'yyyy-MM-dd'),
      category: finalCategory,
      description: data.description,
      amount: data.amount,
      receiptUrl: data.receiptUrl || undefined,
    };

    if (editingExpense) {
      setExpenses(prev => prev.map(exp => exp.id === editingExpense.id ? { ...editingExpense, ...expenseEntryBase } : exp));
    } else {
      const newExpense: Expense = {
        id: `EXP${String(Date.now()).slice(-4)}`,
        ...expenseEntryBase,
      };
      setExpenses(prev => [...prev, newExpense]);
    }
    handleCloseFormDialog();
  };

  const handleOpenDeleteConfirm = (expense: Expense) => {
    setExpenseToDelete(expense);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteExpense = () => {
    if (expenseToDelete) {
      setExpenses(prev => prev.filter(exp => exp.id !== expenseToDelete.id));
      setIsDeleteConfirmOpen(false);
      setExpenseToDelete(null);
    }
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Receipt className="mr-3 h-8 w-8" /> Expense Management
          </h1>
          <p className="text-muted-foreground">Track and manage all business operational expenses.</p>
        </div>
        <Button className="mt-4 sm:mt-0" onClick={() => handleOpenFormDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Expense
        </Button>
      </header>

       <Dialog open={isExpenseFormOpen} onOpenChange={(isOpen) => {
          if (!isOpen) handleCloseFormDialog(); else setIsExpenseFormOpen(true);
        }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingExpense ? "Edit Expense" : "Add New Expense"}</DialogTitle>
            <DialogDescription>
              Fill in the details for the expense.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="exp_date">Date</Label>
                <Controller name="date" control={control} render={({ field }) => <DatePicker date={field.value} onDateChange={field.onChange} />} />
                {errors.date && <p className="text-destructive text-xs">{errors.date.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="exp_category">Category</Label>
                <Controller name="category" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="exp_category"><SelectValue placeholder="Select a category" /></SelectTrigger>
                    <SelectContent>
                      {availableCategories.map(cat => (<SelectItem key={cat} value={cat}>{cat}</SelectItem>))}
                      <SelectItem value="add_new_category">Add New Category...</SelectItem>
                    </SelectContent>
                  </Select>
                )} />
                {errors.category && <p className="text-destructive text-xs">{errors.category.message}</p>}
              </div>
              {isAddingNewCategory && (
                <div className="space-y-1.5">
                  <Label htmlFor="exp_newCategoryName">New Category Name</Label>
                  <Input id="exp_newCategoryName" {...register("newCategoryName")} />
                  {errors.newCategoryName && <p className="text-destructive text-xs">{errors.newCategoryName.message}</p>}
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="exp_description">Description</Label>
                <Input id="exp_description" {...register("description")} />
                {errors.description && <p className="text-destructive text-xs">{errors.description.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="exp_amount">Amount ($)</Label>
                <Input id="exp_amount" type="number" step="0.01" {...register("amount")} />
                {errors.amount && <p className="text-destructive text-xs">{errors.amount.message}</p>}
              </div>
               <div className="space-y-1.5">
                <Label htmlFor="exp_receiptUrl">Receipt URL (Optional)</Label>
                <Input id="exp_receiptUrl" {...register("receiptUrl")} placeholder="https://example.com/receipt.pdf" />
                {errors.receiptUrl && <p className="text-destructive text-xs">{errors.receiptUrl.message}</p>}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseFormDialog}>Cancel</Button>
              <Button type="submit">{editingExpense ? "Save Changes" : "Add Expense"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the expense: &quot;{expenseToDelete?.description}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setExpenseToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteExpense} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>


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
                    {availableCategories.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
            </div>
             <DatePicker date={filterDate} onDateChange={setFilterDate} />
             {(filterDate || filterCategory !== 'all') && <Button variant="ghost" size="sm" onClick={() => { setFilterDate(undefined); setFilterCategory('all'); }}>Clear Filters</Button>}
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
                  <TableCell>{isValid(parseISO(expense.date)) ? format(parseISO(expense.date), 'PP') : expense.date}</TableCell>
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
                        <DropdownMenuItem onClick={() => handleOpenFormDialog(expense)}>
                          <Edit3 className="mr-2 h-4 w-4"/>Edit Expense
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => alert(`Upload receipt for ${expense.id} (not implemented)`)}>
                          <UploadCloud className="mr-2 h-4 w-4"/>Upload Receipt
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive hover:!bg-destructive/10" onClick={() => handleOpenDeleteConfirm(expense)}>
                          <Trash2 className="mr-2 h-4 w-4"/>Delete Expense
                        </DropdownMenuItem>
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

    