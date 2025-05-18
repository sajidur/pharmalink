
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Contact } from "lucide-react";

export default function CustomerManagementPage() {
  return (
    <div className="container mx-auto">
       <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
         <Contact className="mr-3 h-8 w-8" /> Customer Management
        </h1>
        <p className="text-muted-foreground">Manage customer information and history.</p>
      </header>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Customer Database</CardTitle>
          <CardDescription>This section is under construction. Customer management features (add, edit, view) will be available here.</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-muted-foreground text-lg">Customer management interface coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
