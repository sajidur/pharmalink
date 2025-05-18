
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";

export default function DailyReportsPage() {
  return (
    <div className="container mx-auto">
       <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
         <CalendarDays className="mr-3 h-8 w-8" /> Daily Reports
        </h1>
        <p className="text-muted-foreground">View daily operational and sales reports.</p>
      </header>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Today's Summary</CardTitle>
          <CardDescription>This section is under construction. Daily reporting features will be available here.</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-muted-foreground text-lg">Daily reports interface coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
