
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Pill, ShoppingCart, Zap, BarChart3 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]"> {/* Adjusted min-height */}
      {/* Hero Section */}
      <section className="w-full py-12 md:py-24 lg:py-32 bg-gradient-to-br from-primary/10 via-background to-background">
        <div className="container px-4 md:px-6 text-center">
          <div className="max-w-3xl mx-auto">
            <Pill className="mx-auto h-16 w-16 text-primary mb-6" />
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl text-primary">
              PharmaLink
            </h1>
            <p className="mt-4 text-lg text-foreground md:text-xl">
              Your trusted partner for easy medication ordering, smart suggestions, and seamless pharmacy management.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="shadow-lg">
                <Link href="/medication-orders">
                  Order Medications <ShoppingCart className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="shadow-md">
                <Link href="#features">
                  Learn More <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-background">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-primary">
              Why Choose PharmaLink?
            </h2>
            <p className="mt-2 text-muted-foreground md:text-lg">
              Experience the future of pharmacy services.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <CardHeader className="items-center">
                <ShoppingCart className="h-12 w-12 text-accent mb-3" />
                <CardTitle>Easy Medication Ordering</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Quickly find and order your medications from our extensive catalog. Simple, fast, and reliable.
                </CardDescription>
              </CardContent>
            </Card>
            <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <CardHeader className="items-center">
                <Zap className="h-12 w-12 text-accent mb-3" />
                <CardTitle>AI-Powered Suggestions</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Get intelligent recommendations for related medications and health products.
                </CardDescription>
              </CardContent>
            </Card>
            <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <CardHeader className="items-center">
                <BarChart3 className="h-12 w-12 text-accent mb-3" />
                <CardTitle>Comprehensive Management</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Manage orders, inventory, users, and view insightful reports all in one place.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
        <div className="container px-4 md:px-6 text-center">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-primary">
            Ready to Get Started?
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-muted-foreground md:text-lg">
            Join PharmaLink today and streamline your pharmacy experience.
          </p>
          <div className="mt-8">
            <Button asChild size="lg" className="shadow-lg">
              <Link href="/medication-orders">
                Start Ordering Now <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
       {/* Placeholder image section */}
      <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
        <div className="container px-4 md:px-6">
            <Image
                src="https://placehold.co/1200x400.png"
                alt="Pharmacy services"
                width={1200}
                height={400}
                className="rounded-lg shadow-xl mx-auto"
                data-ai-hint="pharmacy health"
            />
        </div>
      </section>
    </div>
  );
}
