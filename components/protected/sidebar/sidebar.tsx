"use client"
import { Division, hasPermission, Role, routes, Subdivision } from "@/lib/permission"
import { LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { logout } from "@/service/session.service"
import { useUser, useUserContext } from "../../../context/user.context"

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const user = useUser()
  const { setUser } = useUserContext()
  const { role, division, subdivision } = user

  async function handleLogout() {
    await logout()
    setUser(null)
    router.replace("/login")
  }

  const visibleRoutes = routes.filter(
    (route) => !route.requires || hasPermission(user, route.requires)
  )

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
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  )
}
