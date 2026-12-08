export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-foreground mb-4">403</h1>
        <p className="text-xl text-foreground/70 mb-6">You dont have permission to access this page.</p>
      </div>
    </div>
  )
}