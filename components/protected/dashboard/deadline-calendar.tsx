"use client"

import { useState } from "react"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"

export function DeadlineCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2024, 11, 28))

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const daysInMonth = getDaysInMonth(currentDate)
  const firstDay = getFirstDayOfMonth(currentDate)
  const days = []

  // Empty cells for days before month starts
  for (let i = 0; i < firstDay; i++) {
    days.push(null)
  }

  // Days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i)
  }

  const deadlineDates = [3, 10, 15, 22, 28]
  const eventDates = [7, 14, 21, 25]

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  return (
    <div className="h-full bg-card rounded-lg border border-border overflow-hidden">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">Deadlines & Events</h2>
        </div>

        <div className="flex items-center justify-between">
          <button onClick={previousMonth} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <div className="text-center">
            <p className="font-semibold text-foreground">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </p>
          </div>
          <button onClick={nextMonth} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6 overflow-y-auto h-96">
        {/* Calendar Grid */}
        <div className="space-y-2">
          <div className="grid grid-cols-7 gap-1">
            {dayNames.map((day) => (
              <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => (
              <div key={index} className="aspect-square flex items-center justify-center">
                {day ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div
                      className={`
                        w-8 h-8 flex items-center justify-center rounded text-sm font-medium
                        ${
                          deadlineDates.includes(day)
                            ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                            : eventDates.includes(day)
                              ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                              : "text-foreground"
                        }
                      `}
                    >
                      {day}
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
        {/* Legend */}
          <div className="border-t border-border pt-4 space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-red-400 dark:bg-red-500" />
              <span className="text-xs text-foreground">Deadlines</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-blue-400 dark:bg-blue-500" />
              <span className="text-xs text-foreground">Events</span>
            </div>
          </div>
      </div>
    </div>
  )
}
