
import { AlertCircle, Clock, CheckCircle, RefreshCw } from "lucide-react"

export function StatusCards() {
  const statuses = [
    {
      id: "pending",
      label: "Pending",
      count: 24,
      icon: Clock,
      color: "bg-yellow-50 dark:bg-yellow-950",
      iconColor: "text-yellow-600 dark:text-yellow-400",
      borderColor: "border-yellow-200 dark:border-yellow-800",
    },
    {
      id: "revision",
      label: "Revision",
      count: 8,
      icon: RefreshCw,
      color: "bg-orange-50 dark:bg-orange-950",
      iconColor: "text-orange-600 dark:text-orange-400",
      borderColor: "border-orange-200 dark:border-orange-800",
    },
    {
      id: "completed",
      label: "Completed",
      count: 156,
      icon: CheckCircle,
      color: "bg-emerald-50 dark:bg-emerald-950",
      iconColor: "text-emerald-600 dark:text-emerald-400",
      borderColor: "border-emerald-200 dark:border-emerald-800",
    },
    {
      id: "failed",
      label: "Failed",
      count: 3,
      icon: AlertCircle,
      color: "bg-red-50 dark:bg-red-950",
      iconColor: "text-red-600 dark:text-red-400",
      borderColor: "border-red-200 dark:border-red-800",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statuses.map((status) => {
        const Icon = status.icon
        return (
          <div
            key={status.id}
            className={`${status.color} ${status.borderColor} border rounded-lg p-6 transition-all hover:shadow-md`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-foreground/70 mb-2">{status.label}</p>
                <p className="text-3xl font-bold text-foreground">{status.count}</p>
              </div>
              <Icon className={`w-8 h-8 ${status.iconColor}`} />
            </div>
            <div className="mt-4 pt-4 border-t border-current border-opacity-10">
              <p className="text-xs text-foreground/60">+2 this week</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
