import { Loader2 } from 'lucide-react'

export default function GlobalLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/40 backdrop-blur-[2px]"
    >
      <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-border/80 bg-card/95 px-6 py-5 shadow-lg">
        <Loader2 className="size-8 animate-spin text-primary" />
        <span className="text-xs font-medium tracking-wide text-muted-foreground">
          Memuat halaman...
        </span>
      </div>
    </div>
  )
}