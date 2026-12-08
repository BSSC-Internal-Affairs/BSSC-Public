'use client'

import { useState } from 'react'
import { CheckCircle, Circle, Edit2, Check, X } from 'lucide-react'
import { UserProfile } from '@/model/user'

const JOB_TITLES = [
  'Administrator',
  'Manager',
  'Developer',
  'Designer',
  'Analyst',
  'Engineer',
  'Coordinator',
  'Specialist',
  'Director',
  'Consultant',
]

interface UserCardProps {
  user: UserProfile
  onToggleStatus: () => void
  onUpdateJobTitle: (newJobTitle: string) => void
}

export function UserCard({ user, onToggleStatus, onUpdateJobTitle }: UserCardProps) {
  const [isEditingJobTitle, setIsEditingJobTitle] = useState(false)
  const [editedJobTitle, setEditedJobTitle] = useState(user.title)

  const handleSaveJobTitle = () => {
    if (editedJobTitle.trim() && editedJobTitle !== user.title) {
      onUpdateJobTitle(editedJobTitle)
      setIsEditingJobTitle(false)
    }
  }

  const handleCancelEdit = () => {
    setEditedJobTitle(user.title)
    setIsEditingJobTitle(false)
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-all">
      {/* Header with avatar and edit button */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-semibold text-primary">
              {user.fullname.substring(0, 2).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground">{user.fullname}</h3>
            {isEditingJobTitle ? (
              <div className="flex items-center gap-2 mt-1">
                <select
                  value={editedJobTitle}
                  onChange={(e) => setEditedJobTitle(e.target.value)}
                  className="flex-1 px-2 py-1 rounded border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  autoFocus
                >
                  <option value="">Select a job title</option>
                  {JOB_TITLES.map((title) => (
                    <option key={title} value={title}>
                      {title}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleSaveJobTitle}
                  className="p-1 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded transition-colors"
                  title="Save"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="p-1 text-foreground/60 hover:bg-foreground/10 rounded transition-colors"
                  title="Cancel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 mt-1 group">
                <p className="text-sm text-foreground/60">{user.title}</p>
                <button
                  onClick={() => setIsEditingJobTitle(true)}
                  className="p-1 text-foreground/40 hover:text-foreground/60 hover:bg-foreground/5 rounded opacity-0 group-hover:opacity-100 transition-all"
                  title="Edit job title"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-border my-4"></div>

      {/* Status and Action */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {user.isActive ? (
            <>
              <CheckCircle className="w-5 h-5 text-emerald-500" />
              <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                Active
              </span>
            </>
          ) : (
            <>
              <Circle className="w-5 h-5 text-foreground/40" />
              <span className="text-sm font-medium text-foreground/60">Inactive</span>
            </>
          )}
        </div>
        <button
          onClick={onToggleStatus}
          className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
            user.isActive
              ? 'bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900'
              : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900'
          }`}
        >
          {user.isActive ? 'Deactivate' : 'Activate'}
        </button>
      </div>
    </div>
  )
}
