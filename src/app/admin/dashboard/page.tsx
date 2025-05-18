
"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, PackageSearch, TrendingUp, Users, CalendarClock, BadgeAlert } from "lucide-react";
import { MOCK_MEDICATIONS } from '@/lib/constants'; // Assuming MOCK_MEDICATIONS has expiryDate and reorderLevel
import type { Medication } from '@/types';
import { format, parseISO, differenceInDays, isBefore } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const EXPIRY_WARNING_DAYS = 30;

interface AlertItem extends Medication {
  alertType: 'expiry' | 'low_stock';
  daysToExpiry?: number;
}

export default function AdminDashboardPage() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    const today = new Date();
    const currentAlerts: AlertItem[] = [];

    MOCK_MEDICATIONS.forEach(item => {
      // Check for expiry
      if (item.expiryDate) {
        const expiry = parseISO(item.expiryDate);
        const daysToExpiry = differenceInDays(expiry, today);
        if (isBefore(expiry, today) || daysToExpiry <= EXPIRY_WARNING_DAYS) {
          currentAlerts.push({ ...item, alertType: 'expiry', daysToExpiry });
        }
      }

      // Check for low stock
      if (item.reorderLevel !== undefined && item.stock < item.reorderLevel) {
        // Avoid duplicate if already added for expiry
        if (!currentAlerts.find(alert => alert.id === item.id && alert.alertType === 'low_stock')) {
           currentAlerts.push({ ...item, alertType: 'low_stock' });
        }
      }
    });
    
    // Sort alerts: expired first, then nearing expiry, then low stock
    currentAlerts.sort((a, b) => {
        if (a.alertType === 'expiry' && b.alertType !== 'expiry') return -1;
        if (a.alertType !== 'expiry' && b.alertType === 'expiry') return 1;
        if (a.alertType === 'expiry' && b.alertType === 'expiry') {
            if (a.daysToExpiry !== undefined && b.daysToExpiry !== undefined) {
                 return (a.daysToExpiry || 0) - (b.daysToExpiry || 0); // Expired/closer to expiry first
            }
        }
        return 0;
    });


    setAlerts(currentAlerts);
  }, []);

  // Mock data - replace with actual data fetching
  const overviewStats = {
    totalRevenueToday: 1250.75,
    pendingOrders: 5,
    lowStockItems: alerts.filter(a => a.alertType === 'low_stock').length,
    expiringSoonItems: alerts.filter(a => a.alertType === 'expiry' && (a.daysToExpiry || 0) > 0).length,
    expiredItems: alerts.filter(a => a.alertType === 'expiry' && (a.daysToExpiry !== undefined && a.daysToExpiry < 0)).length,
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
          <LayoutDashboardIcon className="mr-3 h-8 w-8" /> Admin Dashboard
        </h1>
        <p className="text-muted-foreground">Overview of pharmacy operations and key alerts.</p>
      </header>

      {/* Key Metrics Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 mb-6">
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Today</CardTitle>
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${overviewStats.totalRevenueToday.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">+2.1% from yesterday</p>
          </CardContent>
        </Card>
         <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <PackageSearch className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overviewStats.pendingOrders}</div>
             <Link href="/orders" className="text-xs text-primary hover:underline">View Orders</Link>
          </CardContent>
        </Card>
        <Card className={`shadow-lg hover:shadow-xl transition-shadow ${overviewStats.lowStockItems > 0 ? 'border-yellow-500 bg-yellow-500/10' : ''}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <BadgeAlert className={`h-5 w-5 ${overviewStats.lowStockItems > 0 ? 'text-yellow-600' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overviewStats.lowStockItems > 0 ? 'text-yellow-700' : ''}`}>{overviewStats.lowStockItems}</div>
            <Link href="/admin/inventory" className="text-xs text-primary hover:underline">Manage Inventory</Link>
          </CardContent>
        </Card>
        <Card className={`shadow-lg hover:shadow-xl transition-shadow ${overviewStats.expiringSoonItems > 0 ? 'border-orange-500 bg-orange-500/10' : ''}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <CalendarClock className={`h-5 w-5 ${overviewStats.expiringSoonItems > 0 ? 'text-orange-600' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overviewStats.expiringSoonItems > 0 ? 'text-orange-700' : ''}`}>{overviewStats.expiringSoonItems}</div>
            <p className="text-xs text-muted-foreground">Within {EXPIRY_WARNING_DAYS} days</p>
          </CardContent>
        </Card>
         <Card className={`shadow-lg hover:shadow-xl transition-shadow ${overviewStats.expiredItems > 0 ? 'border-destructive bg-destructive/10' : ''}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired Items</CardTitle>
            <AlertTriangle className={`h-5 w-5 ${overviewStats.expiredItems > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overviewStats.expiredItems > 0 ? 'text-destructive' : ''}`}>{overviewStats.expiredItems}</div>
             <Link href="/admin/inventory" className="text-xs text-primary hover:underline">Check Inventory</Link>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <Card className="shadow-xl mb-6">
          <CardHeader>
            <CardTitle className="flex items-center text-destructive"><AlertTriangle className="mr-2 h-6 w-6" /> Important Alerts</CardTitle>
            <CardDescription>Items requiring immediate attention.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-72">
              <ul className="space-y-3">
                {alerts.map(item => (
                  <li key={`${item.id}-${item.alertType}`} className={`p-3 border rounded-md flex justify-between items-center ${item.alertType === 'expiry' && (item.daysToExpiry === undefined || item.daysToExpiry < 0) ? 'bg-destructive/10 border-destructive/50' : item.alertType === 'expiry' ? 'bg-orange-500/10 border-orange-500/50' : 'bg-yellow-500/10 border-yellow-500/50'}`}>
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      {item.alertType === 'expiry' && (
                        <p className="text-sm">
                          { (item.daysToExpiry !== undefined && item.daysToExpiry < 0)
                            ? `Expired on ${format(parseISO(item.expiryDate!), 'PP')}`
                            : `Expires in ${item.daysToExpiry} days (${format(parseISO(item.expiryDate!), 'PP')})`}
                        </p>
                      )}
                      {item.alertType === 'low_stock' && (
                        <p className="text-sm">
                          Stock: <span className="font-bold">{item.stock}</span> (Reorder at: {item.reorderLevel})
                        </p>
                      )}
                    </div>
                    <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/inventory#${item.id}`}>View Item</Link>
                    </Button>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
      
      {alerts.length === 0 && (
         <Card className="shadow-xl mb-6">
          <CardHeader>
            <CardTitle className="flex items-center text-green-600"><CheckCircle className="mr-2 h-6 w-6" /> No Immediate Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">All inventory items are currently within normal parameters.</p>
          </CardContent>
        </Card>
      )}

      {/* Placeholder for other dashboard widgets like Sales Charts, Recent Activity etc. */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>Recent Sales Activity</CardTitle>
          </CardHeader>
          <CardContent className="h-80 flex items-center justify-center">
            <p className="text-muted-foreground">Sales chart coming soon...</p>
          </CardContent>
        </Card>
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start" variant="outline" asChild><Link href="/admin/pos"><TrendingUp className="mr-2 h-4 w-4"/> New Sale (POS)</Link></Button>
            <Button className="w-full justify-start" variant="outline" asChild><Link href="/admin/inventory"><PackageSearch className="mr-2 h-4 w-4"/> Manage Inventory</Link></Button>
            <Button className="w-full justify-start" variant="outline" asChild><Link href="/orders"><CalendarClock className="mr-2 h-4 w-4"/> View Orders</Link></Button>
             <Button className="w-full justify-start" variant="outline" asChild><Link href="/admin/customers"><Users className="mr-2 h-4 w-4"/> Manage Customers</Link></Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Helper Icon, as LayoutDashboard isn't in older lucide-react or might be mistyped.
// Using a simple one if not found.
const LayoutDashboardIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="9" y1="21" x2="9" y2="9" />
  </svg>
);

const CheckCircle = (props: React.SVGProps<SVGSVGElement>) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);
