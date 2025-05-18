import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PackageSearch } from "lucide-react";

export default function InventoryManagementPage() {
  return (
    <div className="container mx-auto">
       <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
         <PackageSearch className="mr-3 h-8 w-8" /> Inventory Management
        </h1>
        <p className="text-muted-foreground">Manage medication stock and inventory levels.</p>
      </header>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Stock Control</CardTitle>
          <CardDescription>This section is under construction. Inventory management features will be available here.</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-muted-foreground text-lg">Inventory management interface coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
