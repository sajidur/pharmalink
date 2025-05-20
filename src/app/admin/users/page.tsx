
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
import { Badge } from "@/components/ui/badge";
import { Users, MoreHorizontal, PlusCircle, Search, Edit3, Trash2 } from "lucide-react";
import { useForm, type SubmitHandler, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const USER_ROLES = ['Admin', 'Staff', 'Pharmacist'] as const;
type UserRole = typeof USER_ROLES[number];
const USER_STATUSES = ['Active', 'Inactive'] as const;
type UserStatus = typeof USER_STATUSES[number];

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}

const MOCK_USERS_INITIAL: User[] = [
  { id: 'USER001', name: 'Dr. Emily Carter', email: 'emily.carter@pharmalink.com', role: 'Admin', status: 'Active' },
  { id: 'USER002', name: 'Michael Johnson', email: 'michael.j@pharmalink.com', role: 'Pharmacist', status: 'Active' },
  { id: 'USER003', name: 'Sarah Davis', email: 'sarah.d@pharmalink.com', role: 'Staff', status: 'Active' },
  { id: 'USER004', name: 'David Wilson', email: 'david.w@pharmalink.com', role: 'Staff', status: 'Inactive' },
];

const userSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  role: z.enum(USER_ROLES, { errorMap: () => ({ message: "Invalid role" }) }),
  status: z.enum(USER_STATUSES, { errorMap: () => ({ message: "Invalid status" }) }),
  // Add password fields if creating users, for edit they might be separate
});

type UserFormData = z.infer<typeof userSchema>;

export default function UserManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState<User[]>(MOCK_USERS_INITIAL);
  const [isUserFormOpen, setIsUserFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const { register, handleSubmit, reset, control, formState: { errors }, setValue } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      role: 'Staff',
      status: 'Active',
    }
  });

  useEffect(() => {
    if (editingUser) {
      setValue("name", editingUser.name);
      setValue("email", editingUser.email);
      setValue("role", editingUser.role);
      setValue("status", editingUser.status);
    } else {
      reset({ name: '', email: '', role: 'Staff', status: 'Active' });
    }
  }, [editingUser, setValue, reset]);

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenFormDialog = (user: User | null = null) => {
    setEditingUser(user);
    setIsUserFormOpen(true);
  };

  const handleCloseFormDialog = () => {
    setIsUserFormOpen(false);
    setEditingUser(null);
    reset();
  };

  const handleFormSubmit: SubmitHandler<UserFormData> = (data) => {
    if (editingUser) {
      setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...data } : u));
    } else {
      const newUser: User = {
        id: `USER${String(Date.now()).slice(-4)}`,
        ...data,
      };
      setUsers(prev => [...prev, newUser]);
    }
    handleCloseFormDialog();
  };

  const handleOpenDeleteConfirm = (user: User) => {
    setUserToDelete(user);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteUser = () => {
    if (userToDelete) {
      setUsers(prev => prev.filter(u => u.id !== userToDelete.id));
      setIsDeleteConfirmOpen(false);
      setUserToDelete(null);
    }
  };
  
  const handleToggleStatus = (user: User) => {
    setUsers(prev => 
      prev.map(u => 
        u.id === user.id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u
      )
    );
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Users className="mr-3 h-8 w-8" /> User Management
          </h1>
          <p className="text-muted-foreground">Manage staff accounts, roles, and permissions.</p>
        </div>
        <Button className="mt-4 sm:mt-0" onClick={() => handleOpenFormDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New User
        </Button>
      </header>

      <Dialog open={isUserFormOpen} onOpenChange={(isOpen) => {
        if(!isOpen) handleCloseFormDialog(); else setIsUserFormOpen(true);
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingUser ? "Edit User" : "Add New User"}</DialogTitle>
            <DialogDescription>
              {editingUser ? "Update user details and role." : "Set up a new user account."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="userName">Full Name</Label>
                <Input id="userName" {...register("name")} />
                {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="userEmail">Email Address</Label>
                <Input id="userEmail" type="email" {...register("email")} />
                {errors.email && <p className="text-destructive text-xs">{errors.email.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="userRole">Role</Label>
                <Controller
                  name="role"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger id="userRole"><SelectValue placeholder="Select role" /></SelectTrigger>
                      <SelectContent>
                        {USER_ROLES.map(role => <SelectItem key={role} value={role}>{role}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.role && <p className="text-destructive text-xs">{errors.role.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="userStatus">Status</Label>
                 <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger id="userStatus"><SelectValue placeholder="Select status" /></SelectTrigger>
                      <SelectContent>
                        {USER_STATUSES.map(stat => <SelectItem key={stat} value={stat}>{stat}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.status && <p className="text-destructive text-xs">{errors.status.message}</p>}
              </div>
              {/* Password fields would typically be here for new users or in a separate "Reset Password" flow */}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseFormDialog}>Cancel</Button>
              <Button type="submit">{editingUser ? "Save Changes" : "Add User"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the user account for &quot;{userToDelete?.name}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setUserToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteUser} className="bg-destructive hover:bg-destructive/90">Delete User</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Staff & Roles</CardTitle>
          <CardDescription>Administer user accounts and their access levels.</CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search users by name or email..."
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
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.id}</TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell><Badge variant={user.role === 'Admin' ? 'default' : 'secondary'}>{user.role}</Badge></TableCell>
                  <TableCell>
                    <Badge variant={user.status === 'Active' ? 'outline' : 'destructive'} className={user.status === 'Active' ? 'border-green-500 text-green-700' : ''}>
                      {user.status}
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
                        <DropdownMenuItem onClick={() => alert(`Viewing details for ${user.name}`)}>View Details</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenFormDialog(user)}>
                          <Edit3 className="mr-2 h-4 w-4" /> Edit User
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => alert(`Password reset for ${user.name} (not implemented)`)}>Reset Password</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleToggleStatus(user)}>
                          {user.status === 'Active' ? 'Deactivate User' : 'Activate User'}
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive hover:!bg-destructive/10" onClick={() => handleOpenDeleteConfirm(user)}>
                         <Trash2 className="mr-2 h-4 w-4" /> Delete User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No users found.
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

    