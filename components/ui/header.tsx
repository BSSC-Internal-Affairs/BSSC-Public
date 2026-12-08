"use client"

export default function Header({ title, description }: { title: string, description: string }) {
    return (
        <header className="border-b border-border bg-card">
            <div className="max-w-7xl px-6 py-6">
              <div className="flex items-center gap-4 mb-4">
                <h1 className="text-3xl font-bold text-foreground">{title}</h1>
              </div>
              <p className="text-foreground/60">
                {description}
              </p>
            </div>
        </header>
    )
}