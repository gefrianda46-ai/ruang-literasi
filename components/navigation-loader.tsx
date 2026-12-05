'use client'

import { useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'

export function NavigationLoader() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)

  // Matikan loading otomatis saat rute atau query URL selesai berpindah
  useEffect(() => {
    setLoading(false)
  }, [pathname, searchParams])

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const target = event.target as HTMLElement | null
      const anchor = target?.closest('a')
      if (!anchor) return

      const href = anchor.getAttribute('href')
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        anchor.target === '_blank' ||
        anchor.hasAttribute('download')
      ) {
        return
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href)
        const currentUrl = new URL(window.location.href)

        // Hanya tampilkan loading jika pindah ke halaman atau parameter berbeda
        if (
          nextUrl.origin === currentUrl.origin &&
          (nextUrl.pathname !== currentUrl.pathname || nextUrl.search !== currentUrl.search)
        ) {
          setLoading(true)
        }
      } catch {
        // Abaikan jika URL tidak valid
      }
    }

    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [])

  // Pengaman agar tidak terkunci jika navigasi dibatalkan
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 8000)
    return () => clearTimeout(timer)
  }, [loading])

  if (!loading) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-background/40 backdrop-blur-[2px] animate-in fade-in duration-150"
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