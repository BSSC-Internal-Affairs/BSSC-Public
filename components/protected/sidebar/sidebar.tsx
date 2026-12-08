"use client"
import { Division, Role, routes, Subdivision } from "@/lib/permission"
import { LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useUser } from "../../../context/user.context"

export function Sidebar() {
  const pathname = usePathname()

  const user = useUser()
  const { role, division, subdivision } = user
  
  const visibleRoutes = routes.filter(route => {
    if (route.public) return true;

    if (route.allowedRoles && !route.allowedRoles.includes(role as Role))
      return false;

    switch (role as Role) {
      case Role.Advisor:
        return true;
      
      case Role.Excom:
        return true;

      case Role.Manager:
        if (route.allowedDivisions && !route.allowedDivisions.includes(division as Division)) return false;

      case Role.Senior:
        if (route.allowedDivisions && !route.allowedDivisions.includes(division as Division)) return false;

      case Role.Staff:
        if (route.allowedDivisions && !route.allowedDivisions.includes(division as Division)) return false;
    }
    return true;
  });

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border h-screen flex flex-col">
    
      <div className="p-6 border-b border-sidebar-border">
        <h2 className="text-2xl font-bold text-sidebar-foreground">Ticketing</h2>
        <p className="text-sm text-sidebar-foreground/60">Ticket Queue Manager</p>
      </div>

      <nav className="flex-1 p-6 space-y-2">
        {visibleRoutes.map((item) => {
          const Icon = item.icon
          const isActive = pathname === `${item.path({ role: role as Role, division: division as Division, subdivision: subdivision as Subdivision })}`
          return (
            <Link
              href={`${item.path({ role: role as Role, division: division as Division, subdivision: subdivision as Subdivision })}`}
              key={item.label}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent"
              }`}
            >
              <Icon className="w-5 h-5"/>
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-6 border-t border-sidebar-border space-y-3">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  )
}
