
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import type { Medication, CartItem } from '@/types';
import { MOCK_MEDICATIONS } from '@/lib/constants';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Search, PlusCircle, MinusCircle, ShoppingCart, Trash2, DollarSign, XCircle, Pill } from 'lucide-react';

const MedicationCard: React.FC<{ medication: Medication; onAddToCart: (medication: Medication) => void }> = ({ medication, onAddToCart }) => {
  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="p-0">
        <Image
          src={medication.imageUrl}
          alt={medication.name}
          width={300}
          height={200}
          className="object-cover w-full h-48"
          data-ai-hint={medication.dataAiHint || "medicine product"}
        />
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg mb-1">{medication.name}</CardTitle>
        <Badge variant="secondary" className="mb-2">{medication.category}</Badge>
        <CardDescription className="text-sm text-muted-foreground mb-2 h-16 overflow-hidden text-ellipsis">
          {medication.description}
        </CardDescription>
        <p className="text-lg font-semibold text-primary">
          ${medication.price.toFixed(2)}
        </p>
        <p className="text-xs text-muted-foreground">
          {medication.stock > 0 ? `${medication.stock} in stock` : 'Out of stock'}
        </p>
      </CardContent>
      <CardFooter className="p-4 border-t">
        <Button
          onClick={() => onAddToCart(medication)}
          disabled={medication.stock === 0}
          className="w-full"
        >
          <PlusCircle className="mr-2 h-4 w-4" /> Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
};

const ShoppingCartSidebar: React.FC<{
  cart: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  onPlaceOrder: () => void;
}> = ({ cart, onUpdateQuantity, onRemoveItem, onPlaceOrder }) => {
  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);


  if (!mounted) {
    return (
      <Card className="sticky top-20 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center"><ShoppingCart className="mr-2 h-6 w-6" /> Your Order</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading cart...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="sticky top-20 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center"><ShoppingCart className="mr-2 h-6 w-6" /> Your Order</CardTitle>
        {cart.length === 0 && <CardDescription>Your cart is empty.</CardDescription>}
      </CardHeader>
      <CardContent className="p-0">
        {cart.length > 0 && (
          <ScrollArea className="h-[calc(100vh-400px)] max-h-96">
            <div className="p-4 space-y-4">
              {cart.map(item => (
                <div key={item.id} className="flex items-start space-x-3 p-2 rounded-md border">
                  <Image src={item.imageUrl} alt={item.name} width={60} height={60} className="rounded-md object-cover" data-ai-hint={item.dataAiHint || "medicine product"} />
                  <div className="flex-grow">
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-muted-foreground">${item.price.toFixed(2)}</p>
                    <div className="flex items-center mt-1">
                      <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                        <MinusCircle className="h-3 w-3" />
                      </Button>
                      <span className="mx-2 w-6 text-center text-sm">{item.quantity}</span>
                      <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock}>
                        <PlusCircle className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => onRemoveItem(item.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
      {cart.length > 0 && (
        <CardFooter className="flex flex-col space-y-3 p-4 border-t">
          <div className="flex justify-between w-full font-semibold">
            <span>Subtotal:</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <Button className="w-full" onClick={onPlaceOrder}>
            <DollarSign className="mr-2 h-4 w-4" /> Place Order
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};

export default function MedicationOrderPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const { toast } = useToast();

  const filteredMedications = useMemo(() =>
    MOCK_MEDICATIONS.filter(med =>
      med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (med.category && med.category.toLowerCase().includes(searchTerm.toLowerCase()))
    ), [searchTerm]
  );

  const handleAddToCart = (medication: Medication) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === medication.id);
      if (existingItem) {
        if (existingItem.quantity < medication.stock) {
          toast({ title: `${medication.name} quantity updated in cart.` });
          return prevCart.map(item =>
            item.id === medication.id ? { ...item, quantity: item.quantity + 1 } : item
          );
        } else {
          toast({ title: `Max stock for ${medication.name} reached.`, variant: "destructive" });
          return prevCart;
        }
      }
      toast({ title: `${medication.name} added to cart.` });
      return [...prevCart, { ...medication, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (id: string, quantity: number) => {
    setCart(prevCart =>
      prevCart.map(item => (item.id === id ? { ...item, quantity } : item)).filter(item => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
    toast({ title: "Item removed from cart." });
  };

  const handlePlaceOrder = () => {
    if (cart.length === 0) {
      toast({ title: "Your cart is empty.", description: "Add items to your cart before placing an order.", variant: "destructive" });
      return;
    }
    // Mock order placement
    console.log("Order placed:", cart);
    setCart([]);
    toast({
      title: "Order Placed Successfully!",
      description: "Thank you for your order. We will process it shortly.",
    });
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
          <Pill className="mr-3 h-8 w-8" /> Order Medications
        </h1>
        <p className="text-muted-foreground">Search for medications and add them to your cart.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative">
            <Input
              type="text"
              placeholder="Search medications by name or category..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 text-base py-6 rounded-lg shadow-sm"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
             {searchTerm && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 h-7 w-7"
                  onClick={() => setSearchTerm('')}
                >
                  <XCircle className="h-5 w-5 text-muted-foreground hover:text-destructive" />
                </Button>
              )}
          </div>

          {filteredMedications.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredMedications.map(med => (
                <MedicationCard key={med.id} medication={med} onAddToCart={handleAddToCart} />
              ))}
            </div>
          ) : (
            <Card className="p-6 text-center text-muted-foreground shadow-md">
              <Search className="mx-auto h-12 w-12 mb-4 text-primary" />
              <p className="text-lg font-medium">No medications found matching your search.</p>
              <p>Try a different search term or browse all available medications.</p>
            </Card>
          )}
        </div>

        <div className="lg:col-span-1">
          <ShoppingCartSidebar
            cart={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onPlaceOrder={handlePlaceOrder}
          />
        </div>
      </div>
    </div>
  );
}
