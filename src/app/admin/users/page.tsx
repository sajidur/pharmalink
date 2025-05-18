import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function UserManagementPage() {
  return (
    <div className="container mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
         <Users className="mr-3 h-8 w-8" /> User Management
        </h1>
        <p className="text-muted-foreground">Manage staff and user roles.</p>
      </header>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Staff & Roles</CardTitle>
          <CardDescription>This section is under construction. User management features will be available here.</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-muted-foreground text-lg">User management interface coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
