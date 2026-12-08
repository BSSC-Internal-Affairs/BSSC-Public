
import { Mail, MoreVertical } from "lucide-react"

interface MailItem {
  id: string
  from: string
  subject: string
  preview: string
  time: string
  status: "pending" | "revision" | "completed" | "failed"
  unread: boolean
}

export function RecentMails() {
  const mails: MailItem[] = [
    {
      id: "1",
      from: "Sarah Johnson",
      subject: "Project Update - Q4 Planning",
      preview: "We need to discuss the upcoming quarter timeline and deliverables...",
      time: "2 hours ago",
      status: "pending",
      unread: true,
    },
    {
      id: "2",
      from: "Mike Chen",
      subject: "Revision Required - API Documentation",
      preview: "Please review the changes and address the feedback in the document...",
      time: "4 hours ago",
      status: "revision",
      unread: true,
    },
    {
      id: "3",
      from: "Emma Davis",
      subject: "Completed - Design System Update",
      preview: "The new design system components are ready for implementation...",
      time: "1 day ago",
      status: "completed",
      unread: false,
    },
    {
      id: "4",
      from: "James Wilson",
      subject: "Connection Error - Server Deployment",
      preview: "The deployment encountered an issue with the database connection...",
      time: "2 days ago",
      status: "failed",
      unread: false,
    },
    {
      id: "5",
      from: "Lisa Anderson",
      subject: "Pending - Code Review Request",
      preview: "Please review the pull request for the authentication module...",
      time: "3 days ago",
      status: "pending",
      unread: false,
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300"
      case "revision":
        return "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300"
      case "completed":
        return "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300"
      case "failed":
        return "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
      default:
        return "bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-300"
    }
  }

  return (
    <div className="h-full bg-card rounded-lg border border-border overflow-hidden">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2 mb-2">
          <Mail className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-xl font-semibold text-foreground">Recent Messages</h2>
        </div>
        <p className="text-sm text-muted-foreground">Latest messages from your queue</p>
      </div>

      <div className="divide-y divide-border overflow-y-auto max-h-96">
        {mails.map((mail) => (
          <div
            key={mail.id}
            className="p-6 hover:bg-muted/50 transition-colors cursor-pointer border-l-4 border-l-transparent"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-foreground truncate">{mail.from}</h3>
                  {mail.unread && <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />}
                </div>
                <p className="text-sm font-medium text-foreground mb-1 truncate">{mail.subject}</p>
                <p className="text-sm text-muted-foreground truncate">{mail.preview}</p>
              </div>

              <div className="flex items-start gap-3 flex-shrink-0">
                <div className="text-right">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusColor(mail.status)}`}>
                    {mail.status.charAt(0).toUpperCase() + mail.status.slice(1)}
                  </span>
                  <p className="text-xs text-muted-foreground mt-2">{mail.time}</p>
                </div>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <MoreVertical className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>
          </div>
        ))}
        <div className="p-4 border-t border-border text-center">
          <button className="text-sm font-medium text-primary hover:underline">View all messages</button>
        </div>
      </div>
    </div>
  )
}
