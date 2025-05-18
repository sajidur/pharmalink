"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarTrigger,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Home, ShoppingCart, BrainCircuit, Users, LogIn, ScrollText, Settings, PackageSearch, Pill } from 'lucide-react';
import { PharmaLinkLogo } from '@/components/icons/PharmaLinkLogo';
import React from 'react';

const navItems = [
  { href: '/', label: 'Medication Order', icon: ShoppingCart },
  { href: '/orders', label: 'Order Management', icon: ScrollText },
  { href: '/suggestions', label: 'Medication Suggestions', icon: BrainCircuit },
  { href: '/admin/inventory', label: 'Inventory', icon: PackageSearch },
  { href: '/admin/users', label: 'User Management', icon: Users },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar collapsible="icon">
        <SidebarHeader className="p-4">
          <div className="flex items-center gap-2">
            <PharmaLinkLogo className="h-8 w-8 text-primary" />
            <h1 className="text-xl font-semibold group-data-[collapsible=icon]:hidden">
              PharmaLink
            </h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href} legacyBehavior passHref>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={{ children: item.label, side: 'right' }}
                  >
                    <a>
                      <item.icon />
                      <span>{item.label}</span>
                    </a>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        {/* Placeholder for footer items like settings or logout */}
        {/* <SidebarFooter className="mt-auto p-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <Link href="/settings" legacyBehavior passHref>
                <SidebarMenuButton asChild tooltip={{ children: "Settings", side: "right" }}>
                  <a><Settings /><span>Settings</span></a>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/login" legacyBehavior passHref>
                 <SidebarMenuButton asChild tooltip={{ children: "Login", side: "right" }}>
                  <a><LogIn /><span>Login</span></a>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter> */}
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-md sm:px-6 md:hidden">
          <div className="flex items-center gap-2">
             <PharmaLinkLogo className="h-7 w-7 text-primary" />
             <span className="font-semibold">PharmaLink</span>
          </div>
          <SidebarTrigger />
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
