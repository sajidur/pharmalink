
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
import { Home, ShoppingCart, BrainCircuit, Users, LogIn, ScrollText, Settings, PackageSearch, Pill, BarChart3, CalendarDays, CalendarRange } from 'lucide-react';
import { PharmaLinkLogo } from '@/components/icons/PharmaLinkLogo';
import React from 'react';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/medication-orders', label: 'Order Medications', icon: ShoppingCart },
  { href: '/orders', label: 'Manage Orders', icon: ScrollText },
  { href: '/suggestions', label: 'AI Suggestions', icon: BrainCircuit },
  { type: 'separator', label: 'Reports' }, // Conceptual separator, will render like a header for now
  { href: '/reports/daily', label: 'Daily Reports', icon: CalendarDays },
  { href: '/reports/monthly', label: 'Monthly Reports', icon: CalendarRange },
  { href: '/reports/sales', label: 'Sales Overview', icon: BarChart3 },
  { type: 'separator', label: 'Admin' }, // Conceptual separator
  { href: '/admin/inventory', label: 'Inventory', icon: PackageSearch },
  { href: '/admin/users', label: 'User Management', icon: Users },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar collapsible="icon">
        <SidebarHeader className="p-4">
          <Link href="/" className="flex items-center gap-2">
            <PharmaLinkLogo className="h-8 w-8 text-primary" />
            <h1 className="text-xl font-semibold group-data-[collapsible=icon]:hidden">
              PharmaLink
            </h1>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item, index) => {
              if (item.type === 'separator') {
                return (
                  <div key={`separator-${index}`} className="px-3 py-2 mt-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase group-data-[collapsible=icon]:hidden">
                      {item.label}
                    </span>
                    {/* Optionally, add a visual separator line when not collapsed */}
                    {/* <hr className="my-1 border-sidebar-border group-data-[collapsible=icon]:hidden" /> */}
                  </div>
                );
              }
              return (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href!} legacyBehavior passHref>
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
              );
            })}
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
          <Link href="/" className="flex items-center gap-2">
             <PharmaLinkLogo className="h-7 w-7 text-primary" />
             <span className="font-semibold">PharmaLink</span>
          </Link>
          <SidebarTrigger />
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

