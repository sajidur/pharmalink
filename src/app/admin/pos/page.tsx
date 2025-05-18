
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MOCK_MEDICATIONS } from '@/lib/constants'; // Assuming MOCK_MEDICATIONS for search
import type { Medication, CartItem } from '@/types';
import { ShoppingBag, Search, PlusCircle, MinusCircle, Trash2, UserCircle, CreditCard, Printer, DollarSign, ShoppingCart } from "lucide-react";
import Image from 'next/image';

// Simplified version of CartItem for POS
interface POSCartItem extends Medication {
  quantity: number;
}

export default function POSPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Medication[]>([]);
  const [cart, setCart] = useState<POSCartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string | undefined>(undefined);

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }
    const results = MOCK_MEDICATIONS.filter(med =>
      med.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 10); // Limit results for display
    setSearchResults(results);
  };

  const handleAddToCart = (medication: Medication) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === medication.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === medication.id ? { ...item, quantity: Math.min(item.quantity + 1, item.stock) } : item
        );
      }
      return [...prevCart, { ...medication, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (id: string, quantity: number) => {
    setCart(prevCart =>
      prevCart.map(item => (item.id === id ? { ...item, quantity: Math.max(0, Math.min(quantity, item.stock)) } : item))
               .filter(item => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.05; // Example tax rate
  const total = subtotal + tax;

  return (
    <div className="container mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
          <ShoppingBag className="mr-3 h-8 w-8" /> Point of Sale
        </h1>
        <p className="text-muted-foreground">Process sales and generate invoices.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Search & Results */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Search Medications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Enter medication name..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && handleSearch()}
                  className="flex-grow"
                />
                <Button onClick={handleSearch}><Search className="mr-2 h-4 w-4" /> Search</Button>
              </div>
            </CardContent>
            <CardContent>
              <Label>Search Results ({searchResults.length})</Label>
              <ScrollArea className="h-96 border rounded-md mt-2">
                {searchResults.length === 0 && <p className="p-4 text-muted-foreground text-center">No medications found or search not initiated.</p>}
                <div className="p-2 space-y-2">
                  {searchResults.map(med => (
                    <Card key={med.id} className="flex items-center p-2 gap-3">
                      <Image src={med.imageUrl} alt={med.name} width={40} height={40} className="rounded-sm object-cover" data-ai-hint={med.dataAiHint || "medicine product"} />
                      <div className="flex-grow">
                        <p className="font-medium text-sm">{med.name}</p>
                        <p className="text-xs text-muted-foreground">${med.price.toFixed(2)} - Stock: {med.stock}</p>
                      </div>
                      <Button size="sm" onClick={() => handleAddToCart(med)} disabled={med.stock === 0}>
                        <PlusCircle className="h-4 w-4" />
                      </Button>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Cart & Checkout */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="shadow-lg sticky top-20">
            <CardHeader>
              <CardTitle className="flex items-center"><ShoppingCart className="mr-2 h-6 w-6" /> Current Sale</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="customer-select" className="flex items-center mb-1"><UserCircle className="mr-2 h-4 w-4 text-muted-foreground"/> Customer</Label>
                <Select onValueChange={setSelectedCustomer} value={selectedCustomer}>
                  <SelectTrigger id="customer-select">
                    <SelectValue placeholder="Select Customer (Optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="walk-in">Walk-in Customer</SelectItem>
                    <SelectItem value="CUST001">Alice Wonderland</SelectItem>
                    <SelectItem value="CUST002">Bob The Builder</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <Label>Order Items ({cart.length})</Label>
              <ScrollArea className="h-64 border rounded-md">
                {cart.length === 0 && <p className="p-4 text-muted-foreground text-center">Cart is empty.</p>}
                <div className="p-2 space-y-2">
                  {cart.map(item => (
                    <div key={item.id} className="flex items-center gap-2 p-1.5 border rounded-md">
                      <Image src={item.imageUrl} alt={item.name} width={30} height={30} className="rounded-sm object-cover" data-ai-hint={item.dataAiHint || "medicine product"} />
                      <div className="flex-grow">
                        <p className="font-medium text-xs">{item.name}</p>
                        <p className="text-xs text-muted-foreground">${item.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}>
                          <MinusCircle className="h-3 w-3" />
                        </Button>
                        <span className="w-5 text-center text-xs">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock}>
                          <PlusCircle className="h-3 w-3" />
                        </Button>
                      </div>
                       <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => handleRemoveItem(item.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              {cart.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span>Subtotal:</span><span>${subtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Tax (5%):</span><span>${tax.toFixed(2)}</span></div>
                    <div className="flex justify-between font-semibold text-base"><span>Total:</span><span>${total.toFixed(2)}</span></div>
                  </div>
                </>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              <Button className="w-full" disabled={cart.length === 0}>
                <CreditCard className="mr-2 h-4 w-4" /> Proceed to Payment
              </Button>
              <Button variant="outline" className="w-full" disabled={cart.length === 0}>
                 <Printer className="mr-2 h-4 w-4" /> Print Invoice (Placeholder)
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
