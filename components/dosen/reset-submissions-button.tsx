'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { resetAllSubmissions } from '@/app/actions/submissions'
import { useGlobalLoading } from '@/components/navigation-loader'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export type ReadingOption = {
  id: number
  title: string
}

export function ResetSubmissionsButton({
  readings = [],
  defaultReadingId,
  disabled = false,
}: {
  readings?: ReadingOption[]
  defaultReadingId?: number
  disabled?: boolean
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<string>(
    defaultReadingId ? String(defaultReadingId) : 'all',
  )
  const [confirmText, setConfirmText] = useState('')
  const [pending, startTransition] = useTransition()

  const targetReadingId = selected === 'all' ? undefined : Number(selected)
  const targetReading = readings.find((r) => r.id === targetReadingId)

  useGlobalLoading(
    pending,
    targetReading
      ? `Mereset nilai "${targetReading.title}"...`
      : 'Mereset semua nilai dan jawaban...',
  )

  const isConfirmed = confirmText.trim().toUpperCase() === 'RESET'

  function handleReset() {
    if (!isConfirmed) return
    startTransition(async () => {
      const res = await resetAllSubmissions(targetReadingId)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success(
        targetReading
          ? `Nilai dan jawaban pada "${targetReading.title}" berhasil direset.`
          : 'Semua nilai dan jawaban mahasiswa berhasil direset.',
      )
      setConfirmText('')
      setOpen(false)
      router.refresh()
    })
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) {
          setSelected(defaultReadingId ? String(defaultReadingId) : 'all')
        } else {
          setConfirmText('')
        }
      }}
    >
      <AlertDialogTrigger
        render={<Button variant="destructive" disabled={disabled || pending} />}
      >
        {pending ? <Loader2 className="animate-spin" /> : <RotateCcw />}
        Reset Nilai
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Reset Nilai & Jawaban Mahasiswa</AlertDialogTitle>
          <AlertDialogDescription>
            Riwayat pengerjaan, jawaban esai, dan skor mahasiswa pada pilihan di
            bawah akan dihapus permanen agar dapat dikerjakan ulang. Daftar
            bacaan, soal, dan akun mahasiswa tetap aman.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex flex-col gap-4 py-1">
          {readings.length > 0 ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor="reset-reading-select" className="text-xs font-medium">
                Pilih bacaan yang akan direset:
              </Label>
              <select
                id="reset-reading-select"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                disabled={pending}
                className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <option value="all">Semua Bacaan (Reset Total)</option>
                {readings.map((r) => (
                  <option key={r.id} value={String(r.id)}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <Label htmlFor="confirm-reset-input" className="text-xs text-muted-foreground">
              Ketik <span className="font-semibold text-foreground">RESET</span> untuk mengonfirmasi:
            </Label>
            <Input
              id="confirm-reset-input"
              placeholder="Ketik RESET"
              autoComplete="off"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
            />
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={!isConfirmed || pending}
            onClick={(e) => {
              e.preventDefault()
              handleReset()
            }}
          >
            {pending ? <Loader2 className="animate-spin" /> : null} Ya, Reset Permanen
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}