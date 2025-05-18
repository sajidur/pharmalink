
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarRange, DollarSign, ShoppingCart, TrendingUp, BarChartBig, ListOrdered } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Mock data - replace with actual data fetching
const monthlyStats = {
  totalSales: 25850.50,
  totalOrders: 312,
  avgOrderValue: 82.85,
  topProducts: [
    { id: 'MED001', name: 'Paracetamol 500mg', sales: 3500.00 },
    { id: 'MED004', name: 'Vitamin C 1000mg', sales: 2800.50 },
    { id: 'MED002', name: 'Amoxicillin 250mg', sales: 2200.75 },
  ]
};

export default function MonthlyReportsPage() {
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM

  const handleMonthChange = (value: string) => {
    setSelectedMonth(value);
    // Fetch data for the new month
  };
  
  // Generate a list of months for selection (e.g., last 12 months)
  const MOCK_MONTHS = Array.from({length: 12}, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return { value: d.toISOString().slice(0,7), label: d.toLocaleString('default', { month: 'long', year: 'numeric' }) };
  });


  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <CalendarRange className="mr-3 h-8 w-8" /> Monthly Reports
          </h1>
          <p className="text-muted-foreground">Analyze monthly performance and trends.</p>
        </div>
        <div className="mt-4 sm:mt-0 w-full sm:w-auto">
          <Select value={selectedMonth} onValueChange={handleMonthChange}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Select Month" />
            </SelectTrigger>
            <SelectContent>
              {MOCK_MONTHS.map(month => (
                <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales This Month</CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${monthlyStats.totalSales.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{monthlyStats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">+8% from last month</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Order Value</CardTitle>
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${monthlyStats.avgOrderValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">+1.5% from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center"><BarChartBig className="mr-2 h-5 w-5 text-primary" /> Monthly Sales Trend</CardTitle>
            <CardDescription>Visualization of sales over the selected month compared to previous periods.</CardDescription>
          </CardHeader>
          <CardContent className="h-80 flex items-center justify-center">
            <p className="text-muted-foreground text-lg">Monthly sales trend chart will be displayed here.</p>
          </CardContent>
        </Card>
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center"><ListOrdered className="mr-2 h-5 w-5 text-primary" /> Top Selling Products</CardTitle>
            <CardDescription>Products with the highest sales volume this month.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {monthlyStats.topProducts.map(product => (
                <li key={product.id} className="flex justify-between items-center p-2 border-b last:border-b-0">
                  <span className="text-sm font-medium">{product.name}</span>
                  <span className="text-sm text-primary font-semibold">${product.sales.toFixed(2)}</span>
                </li>
              ))}
            </ul>
            {monthlyStats.topProducts.length === 0 && (
                 <p className="text-muted-foreground text-center py-4">No product sales data for this month.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
