'use client'

import { useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'

const LOADING_EVENT = 'app:global-loading'

export function setGlobalLoading(active: boolean, text = 'Memuat halaman...') {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent(LOADING_EVENT, { detail: { active, text } }),
  )
}

export function useGlobalLoading(active: boolean, text = 'Memproses data...') {
  useEffect(() => {
    setGlobalLoading(active, text)
    return () => {
      if (active) setGlobalLoading(false)
    }
  }, [active, text])
}

export function NavigationLoader() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [navLoading, setNavLoading] = useState(false)
  const [actionState, setActionState] = useState({ active: false, text: 'Memproses data...' })

  // Matikan loading navigasi otomatis saat URL selesai berpindah
  useEffect(() => {
    setNavLoading(false)
  }, [pathname, searchParams])

  // Dengarkan event loading dari aksi hapus / edit / simpan
  useEffect(() => {
    function onActionLoading(event: Event) {
      const custom = event as CustomEvent<{ active: boolean; text: string }>
      setActionState({
        active: Boolean(custom.detail?.active),
        text: custom.detail?.text || 'Memproses data...',
      })
    }

    window.addEventListener(LOADING_EVENT, onActionLoading)
    return () => window.removeEventListener(LOADING_EVENT, onActionLoading)
  }, [])

  // Deteksi klik tautan pindah halaman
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

        if (
          nextUrl.origin === currentUrl.origin &&
          (nextUrl.pathname !== currentUrl.pathname || nextUrl.search !== currentUrl.search)
        ) {
          setNavLoading(true)
        }
      } catch {
        // Abaikan jika URL tidak valid
      }
    }

    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [])

  useEffect(() => {
    if (!navLoading) return
    const timer = setTimeout(() => setNavLoading(false), 8000)
    return () => clearTimeout(timer)
  }, [navLoading])

  const visible = actionState.active || navLoading
  const label = actionState.active ? actionState.text : 'Memuat halaman...'

  if (!visible) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-background/45 backdrop-blur-[2px] animate-in fade-in duration-150"
    >
      <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-border/80 bg-card/95 px-6 py-5 shadow-xl">
        <Loader2 className="size-8 animate-spin text-primary" />
        <span className="text-xs font-medium tracking-wide text-muted-foreground">
          {label}
        </span>
      </div>
    </div>
  )
}