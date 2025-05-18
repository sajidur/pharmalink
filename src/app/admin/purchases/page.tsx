
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ShoppingCart, PlusCircle, Search, MoreHorizontal, Truck } from "lucide-react";
import React, { useState } from 'react';

interface PurchaseOrder {
  id: string;
  supplierName: string;
  orderDate: string;
  expectedDelivery: string;
  totalAmount: number;
  status: 'Draft' | 'Ordered' | 'Partially Received' | 'Received' | 'Cancelled';
}

const MOCK_PURCHASE_ORDERS: PurchaseOrder[] = [
  { id: 'PO001', supplierName: 'PharmaSupply Co.', orderDate: '2024-07-01', expectedDelivery: '2024-07-10', totalAmount: 1250.00, status: 'Received' },
  { id: 'PO002', supplierName: 'MediSource Inc.', orderDate: '2024-07-15', expectedDelivery: '2024-07-25', totalAmount: 875.50, status: 'Ordered' },
  { id: 'PO003', supplierName: 'NutriLife Ltd.', orderDate: '2024-07-20', expectedDelivery: '2024-07-30', totalAmount: 300.75, status: 'Draft' },
];

export default function PurchaseManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(MOCK_PURCHASE_ORDERS);

  const filteredPurchaseOrders = purchaseOrders.filter(po =>
    po.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    po.supplierName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <ShoppingCart className="mr-3 h-8 w-8" /> Purchase Management
          </h1>
          <p className="text-muted-foreground">Create and track purchase orders to suppliers.</p>
        </div>
        <Button className="mt-4 sm:mt-0">
          <PlusCircle className="mr-2 h-4 w-4" /> Create New Purchase Order
        </Button>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Purchase Orders</CardTitle>
          <CardDescription>Manage your orders with suppliers.</CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by PO ID or Supplier..."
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
                <TableHead>PO ID</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Expected Delivery</TableHead>
                <TableHead className="text-right">Total Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPurchaseOrders.length > 0 ? filteredPurchaseOrders.map((po) => (
                <TableRow key={po.id}>
                  <TableCell className="font-medium">{po.id}</TableCell>
                  <TableCell>{po.supplierName}</TableCell>
                  <TableCell>{po.orderDate}</TableCell>
                  <TableCell>{po.expectedDelivery}</TableCell>
                  <TableCell className="text-right">${po.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                     <span className={`px-2 py-1 text-xs rounded-full font-medium
                        ${po.status === 'Received' ? 'bg-green-100 text-green-700' :
                          po.status === 'Ordered' ? 'bg-blue-100 text-blue-700' :
                          po.status === 'Draft' ? 'bg-gray-100 text-gray-700' :
                          po.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'}`}>
                      {po.status}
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
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Edit PO</DropdownMenuItem>
                        {po.status === 'Ordered' && <DropdownMenuItem>Mark as Received</DropdownMenuItem>}
                        {po.status === 'Draft' && <DropdownMenuItem>Finalize &amp; Order</DropdownMenuItem>}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">Cancel PO</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No purchase orders found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="mt-6 shadow-lg">
        <CardHeader>
            <CardTitle className="flex items-center"><Truck className="mr-2 text-accent"/> Supplier Interactions</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">This section will provide tools for managing supplier communications, tracking order histories, and evaluating supplier performance. (Under Development)</p>
        </CardContent>
      </Card>
    </div>
  );
}
