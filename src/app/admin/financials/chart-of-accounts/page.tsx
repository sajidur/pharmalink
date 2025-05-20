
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
import { BookUser, MoreHorizontal, PlusCircle, Search, Edit3, Trash2 } from "lucide-react";
import { useForm, type SubmitHandler, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';


// Account types
const ACCOUNT_TYPES = ['Asset', 'Liability', 'Equity', 'Income', 'Expense'] as const;
type AccountType = typeof ACCOUNT_TYPES[number];

interface Account {
  id: string;
  name: string;
  type: AccountType;
  description?: string;
  status: 'Active' | 'Inactive';
}

const MOCK_ACCOUNTS_INITIAL: Account[] = [
  { id: 'ACC001', name: 'Cash on Hand', type: 'Asset', description: 'Physical cash available in the pharmacy', status: 'Active' },
  { id: 'ACC002', name: 'Main Business Checking Account', type: 'Asset', description: 'Primary operational bank account', status: 'Active' },
  { id: 'ACC003', name: 'Savings Account - Business', type: 'Asset', description: 'Business savings account', status: 'Active' },
  { id: 'ACC004', name: 'Inventory - Medications', type: 'Asset', description: 'Value of medications in stock', status: 'Active' },
  { id: 'ACC101', name: 'Accounts Payable - Suppliers', type: 'Liability', description: 'Money owed to suppliers', status: 'Active' },
  { id: 'ACC102', name: 'Credit Card Payable', type: 'Liability', description: 'Outstanding balance on business credit card', status: 'Active' },
  { id: 'ACC201', name: 'Owner\'s Equity', type: 'Equity', description: 'Owner\'s investment in the business', status: 'Active' },
  { id: 'ACC301', name: 'Sales - Medications', type: 'Income', description: 'Revenue from medication sales', status: 'Active' },
  { id: 'ACC302', name: 'Sales - OTC Products', type: 'Income', description: 'Revenue from Over-The-Counter product sales', status: 'Active' },
  { id: 'ACC401', name: 'Rent Expense', type: 'Expense', description: 'Monthly rent for the pharmacy premises', status: 'Active' },
  { id: 'ACC402', name: 'Utilities Expense', type: 'Expense', description: 'Electricity, water, internet bills', status: 'Active' },
  { id: 'ACC403', name: 'Salaries Expense', type: 'Expense', description: 'Staff salaries and wages', status: 'Active' },
];

const accountSchema = z.object({
  name: z.string().min(3, "Account name must be at least 3 characters"),
  type: z.enum(ACCOUNT_TYPES, { errorMap: () => ({ message: "Please select a valid account type" }) }),
  description: z.string().max(200, "Description cannot exceed 200 characters").optional(),
});

type AccountFormData = z.infer<typeof accountSchema>;

export default function ChartOfAccountsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [accounts, setAccounts] = useState<Account[]>(MOCK_ACCOUNTS_INITIAL);
  const [isAccountFormOpen, setIsAccountFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<Account | null>(null);

  const { register, handleSubmit, reset, control, formState: { errors }, setValue } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: '',
      description: '',
      type: 'Asset', // Default type
    }
  });

  useEffect(() => {
    if (editingAccount) {
      setValue("name", editingAccount.name);
      setValue("type", editingAccount.type);
      setValue("description", editingAccount.description || '');
    } else {
      reset({ name: '', description: '', type: 'Asset' });
    }
  }, [editingAccount, setValue, reset]);

  const filteredAccounts = accounts.filter(account =>
    account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenFormDialog = (account: Account | null = null) => {
    setEditingAccount(account);
    setIsAccountFormOpen(true);
  };

  const handleCloseFormDialog = () => {
    setIsAccountFormOpen(false);
    setEditingAccount(null);
    reset();
  };

  const handleFormSubmit: SubmitHandler<AccountFormData> = (data) => {
    if (editingAccount) {
      setAccounts(prev => prev.map(acc => acc.id === editingAccount.id ? { ...editingAccount, ...data } : acc));
    } else {
      const newAccount: Account = {
        id: `ACC${String(Date.now()).slice(-4)}`,
        name: data.name,
        type: data.type,
        description: data.description,
        status: 'Active',
      };
      setAccounts(prev => [...prev, newAccount]);
    }
    handleCloseFormDialog();
  };
  
  const handleOpenDeleteConfirm = (account: Account) => {
    setAccountToDelete(account);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteAccount = () => {
    if (accountToDelete) {
      setAccounts(prev => prev.filter(acc => acc.id !== accountToDelete.id));
      setIsDeleteConfirmOpen(false);
      setAccountToDelete(null);
    }
  };
  
  const handleToggleStatus = (accountId: string) => {
    setAccounts(prevAccounts =>
      prevAccounts.map(acc =>
        acc.id === accountId ? { ...acc, status: acc.status === 'Active' ? 'Inactive' : 'Active' } : acc
      )
    );
  };


  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <BookUser className="mr-3 h-8 w-8" /> Chart of Accounts
          </h1>
          <p className="text-muted-foreground">Manage your business's financial accounts structure. Add asset accounts for bank setup.</p>
        </div>
        <Button className="mt-4 sm:mt-0" onClick={() => handleOpenFormDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Account
        </Button>
      </header>

      <Dialog open={isAccountFormOpen} onOpenChange={(isOpen) => {
        if(!isOpen) handleCloseFormDialog(); else setIsAccountFormOpen(true);
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingAccount ? "Edit Account" : "Add New Account"}</DialogTitle>
            <DialogDescription>
              {editingAccount ? "Update account details." : "Define a new account for your financial records. For bank accounts, select 'Asset' as type."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="acc_name">Account Name</Label>
                <Input id="acc_name" {...register("name")} placeholder="e.g., Main Business Checking Account"/>
                {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
              </div>
              
              <div className="space-y-1.5">
                 <Label htmlFor="acc_type">Account Type</Label>
                  <Controller
                    name="type"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger id="acc_type"><SelectValue placeholder="Select account type" /></SelectTrigger>
                        <SelectContent>
                          {ACCOUNT_TYPES.map(type => (<SelectItem key={type} value={type}>{type}</SelectItem>))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.type && <p className="text-destructive text-xs">{errors.type.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="acc_description">Description (Optional)</Label>
                <Textarea id="acc_description" {...register("description")} placeholder="Briefly describe this account. e.g., Primary operational bank account" />
                {errors.description && <p className="text-destructive text-xs">{errors.description.message}</p>}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseFormDialog}>Cancel</Button>
              <Button type="submit">{editingAccount ? "Save Changes" : "Add Account"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the account &quot;{accountToDelete?.name}&quot;.
              Ensure no transactions are linked to this account before deleting.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setAccountToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive hover:bg-destructive/90">Delete Account</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Accounts List</CardTitle>
          <CardDescription>All defined financial accounts for your pharmacy. Bank accounts are typically 'Asset' type.</CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by account name or type..."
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
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAccounts.length > 0 ? filteredAccounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-medium">{account.id}</TableCell>
                  <TableCell>{account.name}</TableCell>
                  <TableCell><Badge variant="secondary">{account.type}</Badge></TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-xs truncate" title={account.description}>{account.description || 'N/A'}</TableCell>
                  <TableCell>
                     <Badge variant={account.status === 'Active' ? 'outline' : 'destructive'} className={account.status === 'Active' ? 'border-green-500 text-green-700' : ''}>
                      {account.status}
                    </Badge>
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
                        <DropdownMenuItem onClick={() => handleOpenFormDialog(account)}>
                          <Edit3 className="mr-2 h-4 w-4"/> Edit Account
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleStatus(account.id)}>
                            {account.status === 'Active' ? 'Mark as Inactive' : 'Mark as Active'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive hover:!bg-destructive/10" onClick={() => handleOpenDeleteConfirm(account)}>
                          <Trash2 className="mr-2 h-4 w-4"/> Delete Account
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No accounts found.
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
