"use client";

import React, { useState } from 'react';
import type { Order } from '@/types';
import { MOCK_ORDERS } from '@/lib/constants';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { ScrollText, MoreHorizontal, PackageCheck, Truck, Ban, CheckCircle2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const OrderStatusBadge: React.FC<{ status: Order['status'] }> = ({ status }) => {
  const variant: "default" | "secondary" | "destructive" | "outline" =
    status === 'Pending' ? 'default' :
    status === 'Processing' ? 'secondary' :
    status === 'Shipped' ? 'outline' : // Using outline for shipped as an example
    status === 'Delivered' ? 'default' : // Assuming primary for delivered
    'destructive'; // Cancelled

  const Icon =
    status === 'Pending' ? ScrollText :
    status === 'Processing' ? PackageCheck :
    status === 'Shipped' ? Truck :
    status === 'Delivered' ? CheckCircle2 :
    Ban;

  let badgeClass = "";
  if (status === "Pending") badgeClass = "bg-yellow-500/20 text-yellow-700 border-yellow-500/50";
  if (status === "Processing") badgeClass = "bg-blue-500/20 text-blue-700 border-blue-500/50";
  if (status === "Shipped") badgeClass = "bg-purple-500/20 text-purple-700 border-purple-500/50";
  if (status === "Delivered") badgeClass = "bg-green-500/20 text-green-700 border-green-500/50";
  if (status === "Cancelled") badgeClass = "bg-red-500/20 text-red-700 border-red-500/50";


  return (
    <Badge variant="outline" className={`capitalize ${badgeClass} flex items-center gap-1.5`}>
      <Icon className="h-3.5 w-3.5" />
      {status}
    </Badge>
  );
};


export default function OrderManagementPage() {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const { toast } = useToast();

  const handleUpdateStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(prevOrders =>
      prevOrders.map(order =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
    toast({
      title: `Order ${orderId} status updated to ${newStatus}.`,
    });
  };

  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), 'PPpp'); // e.g., Jul 28, 2024, 12:00:00 PM
    } catch (error) {
      return dateString; // Fallback if date is not parsable
    }
  }


  return (
    <div className="container mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
          <ScrollText className="mr-3 h-8 w-8" /> Order Management
        </h1>
        <p className="text-muted-foreground">View and manage customer orders.</p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Incoming Orders</CardTitle>
          <CardDescription>Total {orders.length} orders.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    No orders found.
                  </TableCell>
                </TableRow>
              )}
              {orders.map(order => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.id}</TableCell>
                  <TableCell>{order.customerName}</TableCell>
                  <TableCell>
                    <ul className="list-disc list-inside text-xs">
                      {order.items.map(item => (
                        <li key={item.id}>{item.name} (x{item.quantity})</li>
                      ))}
                    </ul>
                  </TableCell>
                  <TableCell className="text-right">${order.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>{formatDate(order.orderDate)}</TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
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
                        <DropdownMenuItem onClick={() => alert(`Viewing details for ${order.id}`)}>
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Update Status</DropdownMenuLabel>
                        {(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as Order['status'][]).map(status => (
                          <DropdownMenuItem
                            key={status}
                            onClick={() => handleUpdateStatus(order.id, status)}
                            disabled={order.status === status}
                          >
                            Mark as {status}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
