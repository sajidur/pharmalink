
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag } from "lucide-react";

export default function POSPage() {
  return (
    <div className="container mx-auto">
       <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
         <ShoppingBag className="mr-3 h-8 w-8" /> Point of Sale
        </h1>
        <p className="text-muted-foreground">Process sales and generate invoices.</p>
      </header>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Transaction Processing</CardTitle>
          <CardDescription>This section is under construction. POS features including product search, cart management, and invoice generation will be available here.</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-muted-foreground text-lg">Point of Sale interface coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
