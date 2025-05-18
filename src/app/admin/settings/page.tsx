
"use client";

import * as React from "react"; // Added import
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building, Palette, PrinterIcon, DollarSign, Settings as SettingsIcon } from "lucide-react";
import Image from "next/image";

export default function SettingsPage() {
  // Mock settings state - in a real app, this would come from a backend/store
  const [shopName, setShopName] = React.useState("PharmaLink Central");
  const [shopAddress, setShopAddress] = React.useState("123 Health St, MedCity, HC 54321");
  const [shopContact, setShopContact] = React.useState("contact@pharmalink.example.com");
  const [currency, setCurrency] = React.useState("USD");
  const [logoPreview, setLogoPreview] = React.useState<string | null>("https://placehold.co/150x50.png?text=Your+Logo");

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setLogoPreview(URL.createObjectURL(file));
      // Here you would typically upload the file to a server
    }
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
          <SettingsIcon className="mr-3 h-8 w-8" /> Application Settings
        </h1>
        <p className="text-muted-foreground">Manage your pharmacy's operational settings.</p>
      </header>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {/* Shop Details Card */}
        <Card className="lg:col-span-2 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center"><Building className="mr-2 text-accent" /> Shop Details</CardTitle>
            <CardDescription>Update your pharmacy's name, address, and contact information. This information will appear on invoices.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="shopName">Shop Name</Label>
              <Input id="shopName" value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="Your Pharmacy Name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shopAddress">Shop Address</Label>
              <Input id="shopAddress" value={shopAddress} onChange={(e) => setShopAddress(e.target.value)} placeholder="123 Main St, City, Country" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shopContact">Contact Information (Email/Phone)</Label>
              <Input id="shopContact" value={shopContact} onChange={(e) => setShopContact(e.target.value)} placeholder="email@example.com / (555) 123-4567" />
            </div>
             <div className="space-y-2">
              <Label htmlFor="shopLogo">Shop Logo</Label>
              <Input id="shopLogo" type="file" accept="image/*" onChange={handleLogoChange} className="mb-2" />
              {logoPreview && (
                <div className="mt-2 p-2 border rounded-md inline-block bg-muted">
                  <Image src={logoPreview} alt="Shop logo preview" width={150} height={50} className="object-contain" data-ai-hint="shop logo" />
                </div>
              )}
              <p className="text-xs text-muted-foreground">Recommended size: 300x100px. Max 1MB.</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button>Save Shop Details</Button>
          </CardFooter>
        </Card>

        {/* Currency & Invoice Settings Card */}
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center"><DollarSign className="mr-2 text-accent" /> Currency & Invoice</CardTitle>
            <CardDescription>Configure currency and basic invoice settings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger id="currency">
                  <SelectValue placeholder="Select Currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD ($) - United States Dollar</SelectItem>
                  <SelectItem value="EUR">EUR (€) - Euro</SelectItem>
                  <SelectItem value="GBP">GBP (£) - British Pound</SelectItem>
                  <SelectItem value="CAD">CAD (C$) - Canadian Dollar</SelectItem>
                  {/* Add more currencies as needed */}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Note: Full application-wide currency symbol update based on this setting is a future enhancement. Currently displays '$'.
              </p>
            </div>
            <Separator />
             <div className="space-y-2">
                <h4 className="font-medium flex items-center"><PrinterIcon className="mr-2 h-4 w-4 text-muted-foreground" /> Invoice Footer Text</h4>
                <Input placeholder="e.g., Thank you for your business!" />
                <p className="text-xs text-muted-foreground">Custom text to appear at the bottom of invoices.</p>
            </div>
          </CardContent>
           <CardFooter>
            <Button>Save Currency & Invoice Settings</Button>
          </CardFooter>
        </Card>

        {/* Theme Customization Card (Placeholder) */}
        <Card className="shadow-xl lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center"><Palette className="mr-2 text-accent" /> Theme & Appearance</CardTitle>
            <CardDescription>Customize the look and feel of your application (Future Feature).</CardDescription>
          </CardHeader>
          <CardContent className="h-40 flex items-center justify-center">
            <p className="text-muted-foreground">Theme customization options will be available here in a future update.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    
