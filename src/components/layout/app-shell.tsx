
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
} from '@/components/ui/sidebar';
import { 
  Home, ShoppingCart, BrainCircuit, Users, LogIn, ScrollText, Settings,
  PackageSearch, Pill, BarChart3, CalendarDays, CalendarRange, ShoppingBag, 
  Contact, Truck as SupplierIcon, Megaphone, UserCog, Mail as NewsletterIcon,
  LayoutDashboard, Coins, FileText, Receipt, BookUser, MessagesSquare, FileArchive,
  Scale, Landmark, ArrowLeftRight, TrendingUp
} from 'lucide-react';
import { PharmaLinkLogo } from '@/components/icons/PharmaLinkLogo';
import React from 'react';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/medication-orders', label: 'Order Medications', icon: ShoppingCart },
  { href: '/orders', label: 'Manage Orders', icon: ScrollText },
  { href: '/suggestions', label: 'AI Suggestions', icon: BrainCircuit },
  
  { type: 'separator', label: 'Reports' },
  { href: '/reports/daily', label: 'Daily Reports', icon: CalendarDays },
  { href: '/reports/monthly', label: 'Monthly Reports', icon: CalendarRange },
  { href: '/reports/sales', label: 'Sales Overview', icon: BarChart3 },
  
  { type: 'separator', label: 'Admin' },
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/pos', label: 'Point of Sale', icon: ShoppingBag },
  { href: '/admin/sales-invoices', label: 'Sales Invoices', icon: FileArchive },
  { href: '/admin/inventory', label: 'Inventory', icon: PackageSearch },
  { href: '/admin/purchases', label: 'Purchases', icon: Pill }, 
  { href: '/admin/chat', label: 'Customer Chat', icon: MessagesSquare }, 
  { href: '/admin/users', label: 'User Management', icon: Users },
  { href: '/admin/customers', label: 'Customer Management', icon: Contact },
  { href: '/admin/suppliers', label: 'Supplier Management', icon: SupplierIcon },
  { href: '/admin/settings', label: 'Settings', icon: Settings },

  { type: 'separator', label: 'Financials' },
  { href: '/admin/financials/chart-of-accounts', label: 'Chart of Accounts', icon: BookUser },
  { href: '/admin/financials/accounts-receivable', label: 'Accounts Receivable', icon: Coins },
  { href: '/admin/financials/accounts-payable', label: 'Accounts Payable', icon: FileText },
  { href: '/admin/financials/expenses', label: 'Expense Management', icon: Receipt },
  { href: '/admin/financials/trial-balance', label: 'Trial Balance', icon: Scale },
  { href: '/admin/financials/balance-sheet', label: 'Balance Sheet', icon: Landmark },
  { href: '/admin/financials/cash-flow', label: 'Cash Flow', icon: ArrowLeftRight },
  { href: '/admin/financials/income-statement', label: 'Income Statement', icon: TrendingUp },
  
  { type: 'separator', label: 'Engagement' },
  { href: '/admin/marketing', label: 'Marketing', icon: Megaphone },
  { href: '/admin/crm', label: 'CRM', icon: UserCog },
  { href: '/admin/newsletter', label: 'Newsletter', icon: NewsletterIcon },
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
                  </div>
                );
              }
              return (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href!} legacyBehavior passHref>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href! + '/'))}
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
