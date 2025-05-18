
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Send, ListPlus, BarChartHorizontal } from "lucide-react";

export default function NewsletterPage() {
  return (
    <div className="container mx-auto">
       <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center">
            <Mail className="mr-3 h-8 w-8" /> Newsletter Management
          </h1>
          <p className="text-muted-foreground">Create, send, and track email newsletters.</p>
        </div>
         <Button className="mt-4 sm:mt-0">
          <Send className="mr-2 h-4 w-4" /> Create New Newsletter
        </Button>
      </header>

       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center"><Send className="mr-2 text-accent"/> Create & Send</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Design newsletters with rich content and send to subscriber lists.</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center"><ListPlus className="mr-2 text-accent"/> Manage Subscribers</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Import, segment, and manage your email subscriber lists effectively.</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center"><BarChartHorizontal className="mr-2 text-accent"/> Track Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Monitor open rates, click-through rates, and other engagement metrics.</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Newsletter Dashboard</CardTitle>
          <CardDescription>
            This section is under development. Features for creating and sending newsletters, managing subscriber lists,
            designing templates, segmenting lists, and tracking open/click rates will be available here.
          </CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-muted-foreground text-lg">Newsletter tools and dashboards coming soon!</p>
        </CardContent>
      </Card>
    </div>
  );
}
