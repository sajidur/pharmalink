
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarRange } from "lucide-react";

export default function MonthlyReportsPage() {
  return (
    <div className="container mx-auto">
       <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
         <CalendarRange className="mr-3 h-8 w-8" /> Monthly Reports
        </h1>
        <p className="text-muted-foreground">Analyze monthly performance and trends.</p>
      </header>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Monthly Overview</CardTitle>
          <CardDescription>This section is under construction. Monthly reporting features will be available here.</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-muted-foreground text-lg">Monthly reports interface coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
