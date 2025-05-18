
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

export default function SalesOverviewPage() {
  return (
    <div className="container mx-auto">
       <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
         <BarChart3 className="mr-3 h-8 w-8" /> Sales Overview
        </h1>
        <p className="text-muted-foreground">Track sales figures and performance metrics.</p>
      </header>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Sales Analytics</CardTitle>
          <CardDescription>This section is under construction. Sales overview and analytics features will be available here.</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-muted-foreground text-lg">Sales overview interface coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
