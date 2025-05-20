
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCog, UserPlus, ListChecks, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";

export default function CrmPage() {
  const [isAddContactDialogOpen, setIsAddContactDialogOpen] = useState(false);

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <UserCog className="mr-3 h-8 w-8" /> CRM
          </h1>
          <p className="text-muted-foreground">Customer Relationship Management.</p>
        </div>
        <Dialog open={isAddContactDialogOpen} onOpenChange={setIsAddContactDialogOpen}>
          <DialogTrigger asChild>
            <Button className="mt-4 sm:mt-0">
                <UserPlus className="mr-2 h-4 w-4" /> Add New Contact
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Contact</DialogTitle>
              <DialogDescription>
                The form to add a new contact will be implemented here.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 text-center text-muted-foreground">
              Contact form fields will appear here.
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="button" disabled>Save Contact (Disabled)</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center"><UserPlus className="mr-2 text-accent"/> Contact Management</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">View, edit, and organize all customer and lead contacts in one place.</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center"><ListChecks className="mr-2 text-accent"/> Interaction Logging</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Track all communications, notes, and history for each contact.</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center"><MessageSquare className="mr-2 text-accent"/> Communication Tools</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Integrate email and messaging to communicate directly from the CRM.</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>CRM Dashboard</CardTitle>
          <CardDescription>
            This section is under development. Features for managing customer relationships, tracking interactions,
            building a comprehensive customer database, lead tracking, and sales pipeline visualization will be available here.
          </CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-muted-foreground text-lg">CRM tools and dashboards coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
