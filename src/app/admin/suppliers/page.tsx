
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck } from "lucide-react"; // Using Truck as a placeholder for suppliers

export default function SupplierManagementPage() {
  return (
    <div className="container mx-auto">
       <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
         <Truck className="mr-3 h-8 w-8" /> Supplier Management
        </h1>
        <p className="text-muted-foreground">Manage supplier information and purchase orders.</p>
      </header>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Supplier Database</CardTitle>
          <CardDescription>This section is under construction. Supplier management features (add, edit, view) will be available here.</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-muted-foreground text-lg">Supplier management interface coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
