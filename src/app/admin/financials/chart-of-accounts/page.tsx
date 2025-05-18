
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { BookUser, MoreHorizontal, PlusCircle, Search, Edit2 } from "lucide-react";
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from '@/components/ui/badge';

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

const MOCK_ACCOUNTS: Account[] = [
  { id: 'ACC001', name: 'Cash on Hand', type: 'Asset', description: 'Physical cash available in the pharmacy', status: 'Active' },
  { id: 'ACC002', name: 'Bank Account - Checking', type: 'Asset', description: 'Primary checking account for operations', status: 'Active' },
  { id: 'ACC003', name: 'Inventory - Medications', type: 'Asset', description: 'Value of medications in stock', status: 'Active' },
  { id: 'ACC101', name: 'Accounts Payable - Suppliers', type: 'Liability', description: 'Money owed to suppliers', status: 'Active' },
  { id: 'ACC201', name: 'Owner\'s Equity', type: 'Equity', description: 'Owner\'s investment in the business', status: 'Active' },
  { id: 'ACC301', name: 'Sales - Medications', type: 'Income', description: 'Revenue from medication sales', status: 'Active' },
  { id: 'ACC401', name: 'Rent Expense', type: 'Expense', description: 'Monthly rent for the pharmacy premises', status: 'Active' },
  { id: 'ACC402', name: 'Utilities Expense', type: 'Expense', description: 'Electricity, water, internet bills', status: 'Inactive' },
];

const accountSchema = z.object({
  name: z.string().min(3, "Account name must be at least 3 characters"),
  type: z.enum(ACCOUNT_TYPES, { errorMap: () => ({ message: "Please select a valid account type" }) }),
  description: z.string().optional(),
});

type AccountFormData = z.infer<typeof accountSchema>;

export default function ChartOfAccountsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [accounts, setAccounts] = useState<Account[]>(MOCK_ACCOUNTS);
  const [isAddAccountDialogOpen, setIsAddAccountDialogOpen] = useState(false);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
        name: '',
        description: '',
    }
  });

  const filteredAccounts = accounts.filter(account =>
    account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddAccount: SubmitHandler<AccountFormData> = (data) => {
    const newAccount: Account = {
      id: `ACC${String(accounts.length + 101).padStart(3, '0')}`, // ensure unique enough IDs
      name: data.name,
      type: data.type,
      description: data.description,
      status: 'Active',
    };
    setAccounts(prev => [...prev, newAccount]);
    reset();
    setIsAddAccountDialogOpen(false);
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <BookUser className="mr-3 h-8 w-8" /> Chart of Accounts
          </h1>
          <p className="text-muted-foreground">Manage your business's financial accounts structure.</p>
        </div>
        <Dialog open={isAddAccountDialogOpen} onOpenChange={setIsAddAccountDialogOpen}>
          <DialogTrigger asChild>
            <Button className="mt-4 sm:mt-0">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Account
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle>Add New Account</DialogTitle>
              <DialogDescription>
                Define a new account for your financial records.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(handleAddAccount)}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="acc_name" className="text-right">Name</Label>
                  <Input id="acc_name" {...register("name")} className="col-span-3" />
                  {errors.name && <p className="col-span-4 text-destructive text-xs text-right">{errors.name.message}</p>}
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                   <Label htmlFor="acc_type" className="text-right">Type</Label>
                    <div className="col-span-3">
                        <Select onValueChange={(value) => reset({ ...control._formValues, type: value as AccountType })} defaultValue={control._formValues.type} >
                            <SelectTrigger id="acc_type">
                                <SelectValue placeholder="Select account type" />
                            </SelectTrigger>
                            <SelectContent>
                                {ACCOUNT_TYPES.map(type => (
                                <SelectItem key={type} value={type}>{type}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                         {errors.type && <p className="text-destructive text-xs text-right mt-1">{errors.type.message}</p>}
                    </div>
                </div>

                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="acc_description" className="text-right">Description</Label>
                  <Input id="acc_description" {...register("description")} className="col-span-3" />
                  {errors.description && <p className="col-span-4 text-destructive text-xs text-right">{errors.description.message}</p>}
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit">Add Account</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Accounts List</CardTitle>
          <CardDescription>All defined financial accounts for your pharmacy.</CardDescription>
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
                  <TableCell className="text-xs text-muted-foreground">{account.description || 'N/A'}</TableCell>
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
                        <DropdownMenuItem><Edit2 className="mr-2 h-4 w-4"/> Edit Account</DropdownMenuItem>
                        <DropdownMenuItem>
                            {account.status === 'Active' ? 'Mark as Inactive' : 'Mark as Active'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">Delete Account</DropdownMenuItem>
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

    