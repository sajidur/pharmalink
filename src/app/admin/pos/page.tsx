
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MOCK_MEDICATIONS, MOCK_COMPLETED_SALES } from '@/lib/constants';
import type { Medication, POSCartItem, CompletedSaleData } from '@/types';
import { ShoppingCart, Search, PlusCircle, MinusCircle, Trash2, UserCircle, CreditCard, Percent, Receipt } from "lucide-react";
import Image from 'next/image';
import { InvoiceDialog } from '@/components/pos/invoice-dialog';
import { useToast } from '@/hooks/use-toast';
import { useSearchParams, useRouter } from 'next/navigation';

// Define MOCK_CUSTOMERS_NAMES here or import if it's in constants
const MOCK_CUSTOMERS_NAMES: Record<string, string> = {
    "walk-in": "Walk-in Customer",
    "CUST001": "Alice Wonderland",
    "CUST002": "Bob The Builder",
};


export default function POSPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Medication[]>(MOCK_MEDICATIONS);
  const [cart, setCart] = useState<POSCartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string | undefined>("walk-in");
  const [discount, setDiscount] = useState<number>(0);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [completedSaleData, setCompletedSaleData] = useState<CompletedSaleData | null>(null);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const orderIdToModify = searchParams.get('modifyOrderId');
    if (orderIdToModify && !editingOrderId) { // Check !editingOrderId to prevent re-loading if already in edit mode from this load
      const saleToModify = MOCK_COMPLETED_SALES.find(sale => sale.orderId === orderIdToModify);
      if (saleToModify) {
        // Ensure cart items are compatible with POSCartItem structure.
        // If Medication and POSCartItem structures diverge significantly, mapping might be needed here.
        // For now, assuming direct compatibility or that POSCartItem includes all needed Medication fields.
        setCart(saleToModify.cart.map(item => ({
            ...item, // Spread existing POSCartItem properties
            // Find corresponding medication from MOCK_MEDICATIONS to get latest stock, etc. if needed
            // For simplicity, we'll use the stock from the saved cart item for now.
            // If you need live stock, you'd fetch MOCK_MEDICATIONS.find(m => m.id === item.id).stock
        })));
        setSelectedCustomer(Object.keys(MOCK_CUSTOMERS_NAMES).find(key => MOCK_CUSTOMERS_NAMES[key] === saleToModify.customerName) || "walk-in");
        setDiscount(saleToModify.discountApplied || 0);
        setEditingOrderId(orderIdToModify);
        toast({ title: "Modifying Invoice", description: `Loaded invoice ${orderIdToModify} for editing.` });
      } else {
        toast({ title: "Error", description: `Invoice ${orderIdToModify} not found for modification.`, variant: "destructive" });
        router.replace('/admin/pos'); // Clear invalid query param
      }
    }
  }, [searchParams, editingOrderId, router]); // Add router to dependencies

  useEffect(() => {
    if (searchTerm.trim()) {
      const results = MOCK_MEDICATIONS.filter(med =>
        med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (med.category && med.category.toLowerCase().includes(searchTerm.toLowerCase()))
      ).slice(0, 10); 
      setSearchResults(results);
    } else {
      setSearchResults(MOCK_MEDICATIONS); 
    }
  }, [searchTerm]);

  const handleAddToCart = (medication: Medication) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === medication.id);
      if (existingItem) {
        if (existingItem.quantity < medication.stock) {
          return prevCart.map(item =>
            item.id === medication.id ? { ...item, quantity: item.quantity + 1 } : item
          );
        } else {
          toast({ title: "Max stock reached", description: `Cannot add more ${medication.name} to cart.`, variant: "destructive" });
          return prevCart;
        }
      }
      const cartItem: POSCartItem = {
        id: medication.id,
        name: medication.name,
        price: medication.price,
        quantity: 1,
        stock: medication.stock,
        imageUrl: medication.imageUrl,
        unit: medication.unit,
        dataAiHint: medication.dataAiHint,
        category: medication.category,
        dosageForm: medication.dosageForm,
        manufacturer: medication.manufacturer,
      };
      return [...prevCart, cartItem];
    });
  };

  const handleUpdateQuantity = (id: string, quantity: number) => {
    setCart(prevCart => {
      const itemToUpdate = prevCart.find(item => item.id === id);
      if (itemToUpdate && quantity > itemToUpdate.stock) {
         toast({ title: "Max stock reached", description: `Cannot set quantity of ${itemToUpdate.name} above stock.`, variant: "destructive" });
         return prevCart.map(item => (item.id === id ? { ...item, quantity: Math.max(0, Math.min(item.stock, item.stock)) } : item))
                       .filter(item => item.quantity > 0);
      }
      return prevCart.map(item => (item.id === id ? { ...item, quantity: Math.max(0, quantity) } : item))
                     .filter(item => item.quantity > 0);
    });
  };

  const handleRemoveItem = (id: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
  };

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const discountAmount = useMemo(() => (subtotal * discount) / 100, [subtotal, discount]);
  const taxableAmount = useMemo(() => subtotal - discountAmount, [subtotal, discountAmount]);
  const taxRate = 0.05; // 5% tax rate
  const tax = useMemo(() => taxableAmount * taxRate, [taxableAmount, taxRate]);
  const total = useMemo(() => taxableAmount + tax, [taxableAmount, taxRate]);

  const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = parseFloat(e.target.value);
    if (isNaN(value) || value < 0) {
      value = 0;
    } else if (value > 100) {
      value = 100;
    }
    setDiscount(value);
  };

  const handleProceedToPayment = () => {
    if (cart.length === 0) {
      toast({ title: "Cart is empty", description: "Please add items to the cart before proceeding.", variant: "destructive" });
      return;
    }

    const customerName = selectedCustomer ? MOCK_CUSTOMERS_NAMES[selectedCustomer] : "Walk-in Customer";
    
    const currentSaleData: CompletedSaleData = {
      cart,
      customerName: customerName,
      subtotal,
      discountApplied: discount,
      discountAmount,
      taxableAmount,
      tax,
      total,
      orderId: editingOrderId || `INV-${Date.now().toString().slice(-6)}`,
      saleDate: new Date().toISOString(),
    };
    
    if (editingOrderId) {
      const saleIndex = MOCK_COMPLETED_SALES.findIndex(sale => sale.orderId === editingOrderId);
      if (saleIndex > -1) {
        MOCK_COMPLETED_SALES[saleIndex] = currentSaleData;
        toast({ title: "Sale Modified", description: `Invoice ${editingOrderId} updated successfully.` });
      } else {
        toast({ title: "Error Modifying Sale", description: `Could not find invoice ${editingOrderId} to update. Saving as new.`, variant: "destructive" });
        MOCK_COMPLETED_SALES.push(currentSaleData); // Fallback to creating new
      }
    } else {
      MOCK_COMPLETED_SALES.push(currentSaleData);
      toast({ title: "Sale Processed", description: "Invoice generated successfully." });
    }
    
    setCompletedSaleData(currentSaleData);
    setIsInvoiceDialogOpen(true);

    setCart([]);
    setDiscount(0);
    setSelectedCustomer("walk-in"); 
    setSearchTerm(''); 
    setEditingOrderId(null); // Reset editing mode

    // Clear the query parameter from URL after processing
    router.replace('/admin/pos', undefined); 
  };

  return (
    <div className="container mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary flex items-center">
          <ShoppingCart className="mr-3 h-8 w-8" /> Point of Sale {editingOrderId && <span className="text-lg text-accent ml-2">(Modifying Invoice: {editingOrderId})</span>}
        </h1>
        <p className="text-muted-foreground">Process sales and generate invoices.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Search Medications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Enter medication name or category..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="flex-grow"
                />
              </div>
            </CardContent>
            <CardContent>
              <Label>Available Items ({searchResults.length})</Label>
              <ScrollArea className="h-96 border rounded-md mt-2">
                {searchResults.length === 0 && searchTerm.trim() && <p className="p-4 text-muted-foreground text-center">No medications found for &quot;{searchTerm}&quot;.</p>}
                {searchResults.length === 0 && !searchTerm.trim() && <p className="p-4 text-muted-foreground text-center">No medications available. Type to search.</p>}
                <div className="p-2 space-y-2">
                  {searchResults.map(med => (
                    <Card key={med.id} className="flex items-center p-2 gap-3">
                      <Image src={med.imageUrl} alt={med.name} width={40} height={40} className="rounded-sm object-cover" data-ai-hint={med.dataAiHint || "medicine product"} />
                      <div className="flex-grow">
                        <p className="font-medium text-sm">{med.name}</p>
                        <p className="text-xs text-muted-foreground">
                          ${med.price.toFixed(2)} {med.unit ? `(${med.unit})` : ''} - Stock: {med.stock}
                        </p>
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
                    <SelectValue placeholder="Select Customer" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="walk-in">Walk-in Customer</SelectItem>
                    {Object.entries(MOCK_CUSTOMERS_NAMES).map(([id, name]) => {
                        if (id === "walk-in") return null; // Already handled
                        return <SelectItem key={id} value={id}>{name}</SelectItem>;
                    })}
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
                        <p className="font-medium text-xs">{item.name} {item.unit ? <span className="text-muted-foreground text-xs">({item.unit})</span> : ''}</p>
                        <p className="text-xs text-muted-foreground">${item.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}>
                          <MinusCircle className="h-3 w-3" />
                        </Button>
                        <Input 
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleUpdateQuantity(item.id, parseInt(e.target.value,10) || 0)}
                            className="w-10 h-6 text-center text-xs p-0 border-0 focus-visible:ring-0 bg-transparent"
                            min="0"
                            max={item.stock}
                        />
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
                   <div className="space-y-2">
                    <Label htmlFor="discount-input" className="flex items-center">
                      <Percent className="mr-2 h-4 w-4 text-muted-foreground"/> Discount (%)
                    </Label>
                    <Input
                      id="discount-input"
                      type="number"
                      value={discount}
                      onChange={handleDiscountChange}
                      placeholder="0"
                      min="0"
                      max="100"
                      className="h-8 text-sm"
                    />
                  </div>
                  <Separator />
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span>Subtotal:</span><span>${subtotal.toFixed(2)}</span></div>
                    {discount > 0 && (
                      <div className="flex justify-between text-destructive">
                        <span>Discount ({discount}%):</span>
                        <span>-${discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between"><span>Taxable Amount:</span><span>${taxableAmount.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Tax ({taxRate * 100}%):</span><span>${tax.toFixed(2)}</span></div>
                    <div className="flex justify-between font-semibold text-base"><span>Total:</span><span>${total.toFixed(2)}</span></div>
                  </div>
                </>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              <Button className="w-full" disabled={cart.length === 0} onClick={handleProceedToPayment}>
                <CreditCard className="mr-2 h-4 w-4" /> {editingOrderId ? "Update Sale" : "Proceed to Payment"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
      {completedSaleData && (
        <InvoiceDialog 
          isOpen={isInvoiceDialogOpen} 
          onOpenChange={setIsInvoiceDialogOpen} 
          saleData={completedSaleData} 
        />
      )}
    </div>
  );
}
