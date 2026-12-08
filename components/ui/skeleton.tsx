import { cn } from "@/lib/utils"

/**
 * Placeholder block for content that hasn't arrived yet.
 *
 * The `data-slot="skeleton"` attribute is load-bearing, not decoration: the
 * prefers-reduced-motion rule in globals.css targets it to kill the pulse.
 * Keep it even when overriding every class.
 *
 * On the login card pass `bg-skeleton-glass` — that surface is bg-white/70,
 * and the opaque `bg-skeleton` grey is invisible against it.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-skeleton rounded-md bg-skeleton", className)}
      {...props}
    />
  )
}

export { Skeleton }
