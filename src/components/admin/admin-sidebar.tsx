'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from '@/components/ui/sidebar'
import { ADMIN_SECTIONS, isActive, LOG_SECTION, START_SECTION, type AdminSection } from '@/lib/admin/sections'
import type { AppEnv } from '@/lib/env'

interface AdminSidebarProps {
  /** Open tasks per area id (only areas with something to do). */
  counts: Record<string, number>
  appEnv: AppEnv
}

/** PROJ-4: Menu of the admin panel, built from the directory of admin areas. */
export function AdminSidebar({ counts, appEnv }: AdminSidebarProps) {
  const pathname = usePathname()

  const item = (section: AdminSection) => {
    const Icon = section.icon
    const count = counts[section.id]
    return (
      <SidebarMenuItem key={section.id}>
        <SidebarMenuButton asChild isActive={isActive(section.href, pathname)} tooltip={section.title}>
          <Link href={section.href} aria-current={isActive(section.href, pathname) ? 'page' : undefined}>
            <Icon aria-hidden="true" />
            <span>{section.title}</span>
          </Link>
        </SidebarMenuButton>
        {count ? <SidebarMenuBadge aria-label={`${count} offen`}>{count > 99 ? '99+' : count}</SidebarMenuBadge> : null}
      </SidebarMenuItem>
    )
  }

  return (
    <Sidebar
      collapsible="icon"
      aria-label="Admin-Menü"
      // Below the sticky test banner (28px high, one line from tablet width on).
      className={appEnv === 'test' ? 'md:top-7 md:h-[calc(100svh-1.75rem)]' : undefined}
    >
      <SidebarHeader className="px-4 py-5 group-data-[collapsible=icon]:px-2">
        <Link href="/" className="flex items-baseline gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Image
            src="/brand/lokaly-teal.svg"
            alt="LOKALY"
            width={96}
            height={21}
            className="group-data-[collapsible=icon]:hidden"
            priority
          />
          <span className="text-sm font-semibold text-ink group-data-[collapsible=icon]:text-xs">Admin</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {item(START_SECTION)}
              {ADMIN_SECTIONS.map(item)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarSeparator />
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>{item(LOG_SECTION)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {appEnv === 'live' && (
        <SidebarFooter className="px-4 pb-4 group-data-[collapsible=icon]:hidden">
          <p className="text-xs text-pebble">
            Umgebung: <span className="font-medium text-ink">Live</span>
          </p>
        </SidebarFooter>
      )}
    </Sidebar>
  )
}
