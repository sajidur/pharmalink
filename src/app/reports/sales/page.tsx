
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { BarChart3, DollarSign, Percent, ShoppingBasket, CalendarIcon, PieChart } from "lucide-react";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";

// Mock data - replace with actual data fetching
const salesOverviewData = {
  totalRevenue: 75230.90,
  totalProfit: 18807.72, // Assuming 25% profit margin for example
  averageOrderValue: 85.50,
  conversionRate: 3.5, // Percentage
  salesByCateogry: [
    { category: 'Pain Relief', sales: 25000 },
    { category: 'Antibiotics', sales: 15000 },
    { category: 'Vitamins', sales: 18000 },
    { category: 'Allergy Relief', sales: 10000 },
    { category: 'Other', sales: 7230.90 },
  ]
};


export default function SalesOverviewPage() {
 const [dateRange, setDateRange] = React.useState<DateRange | undefined>({
    from: new Date(new Date().setDate(new Date().getDate() - 30)), // Default to last 30 days
    to: new Date(),
  });

  return (
    <div className="container mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <BarChart3 className="mr-3 h-8 w-8" /> Sales Overview
          </h1>
          <p className="text-muted-foreground">Track sales figures and performance metrics across date ranges.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={"outline"}
                className={cn(
                  "w-[260px] justify-start text-left font-normal",
                  !dateRange && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, "LLL dd, y")} -{" "}
                      {format(dateRange.to, "LLL dd, y")}
                    </>
                  ) : (
                    format(dateRange.from, "LLL dd, y")
                  )
                ) : (
                  <span>Pick a date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange?.from}
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${salesOverviewData.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">For selected period</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Profit (Est.)</CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${salesOverviewData.totalProfit.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">25% estimated margin</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
            <ShoppingBasket className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${salesOverviewData.averageOrderValue.toFixed(2)}</div>
             <p className="text-xs text-muted-foreground">Across all orders</p>
          </CardContent>
        </Card>
         <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Percent className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{salesOverviewData.conversionRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Visits to orders</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center"><PieChart className="mr-2 h-5 w-5 text-primary" /> Sales by Category</CardTitle>
            <CardDescription>Breakdown of sales revenue by medication category for the selected period.</CardDescription>
          </CardHeader>
          <CardContent className="h-96 flex items-center justify-center">
             <p className="text-muted-foreground text-lg">Sales by category chart will be displayed here.</p>
            {/* Placeholder for actual chart component
            Example: <SalesCategoryChart data={salesOverviewData.salesByCateogry} /> */}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Example DatePicker component (you might want to create this as a separate UI component)
// For now, this is a very basic placeholder. A real one would use react-day-picker.
// import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
// import { Button } from "@/components/ui/button";
// import { Calendar as CalendarIcon } from "lucide-react";
// import { Calendar } from "@/components/ui/calendar";
// import { format } from "date-fns";
// import type { DateRange } from "react-day-picker";
// import { cn } from "@/lib/utils";

// interface DatePickerProps {
//   dateRange: DateRange | undefined;
//   onDateRangeChange: (dateRange: DateRange | undefined) => void;
//   className?: string;
// }

// export function DateRangePicker({ dateRange, onDateRangeChange, className }: DatePickerProps) {
//   return (
//     <div className={cn("grid gap-2", className)}>
//       <Popover>
//         <PopoverTrigger asChild>
//           <Button
//             id="date"
//             variant={"outline"}
//             className={cn(
//               "w-[260px] justify-start text-left font-normal",
//               !dateRange && "text-muted-foreground"
//             )}
//           >
//             <CalendarIcon className="mr-2 h-4 w-4" />
//             {dateRange?.from ? (
//               dateRange.to ? (
//                 <>
//                   {format(dateRange.from, "LLL dd, y")} -{" "}
//                   {format(dateRange.to, "LLL dd, y")}
//                 </>
//               ) : (
//                 format(dateRange.from, "LLL dd, y")
//               )
//             ) : (
//               <span>Pick a date range</span>
//             )}
//           </Button>
//         </PopoverTrigger>
//         <PopoverContent className="w-auto p-0" align="end">
//           <Calendar
//             initialFocus
//             mode="range"
//             defaultMonth={dateRange?.from}
//             selected={dateRange}
//             onSelect={onDateRangeChange}
//             numberOfMonths={2}
//           />
//         </PopoverContent>
//       </Popover>
//     </div>
//   );
// }

// You'll need to ensure you have a DatePicker component or integrate one.
// For ShadCN, it usually involves `Popover`, `Button`, `CalendarIcon` and `Calendar`.
// The placeholder above is a simplified reference. A real implementation would be more robust.
// The import for DatePicker was removed from the top of the file for now.
// A simple Popover with Calendar is used directly in the SalesOverviewPage.
