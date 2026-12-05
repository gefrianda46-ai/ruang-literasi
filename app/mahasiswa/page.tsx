import Link from 'next/link'
import { count, eq } from 'drizzle-orm'
import { ArrowRight, BookOpenText, Sparkles, Trophy } from 'lucide-react'
import { SettingsButton } from '@/components/settings-button'
import { UserAvatar } from '@/components/user-avatar'
import { db } from '@/lib/db'
import { reading, submission } from '@/lib/db/schema'
import { requireUser } from '@/lib/session'

export default async function MahasiswaHome() {
  const user = await requireUser('mahasiswa')
  const [[totalReadings], [done]] = await Promise.all([
    db.select({ value: count() }).from(reading),
    db.select({ value: count() }).from(submission).where(eq(submission.userId, user.id)),
  ])

  const progressPct =
    totalReadings.value > 0 ? Math.min(100, Math.round((done.value / totalReadings.value) * 100)) : 0

  return (
    <div className="flex flex-col gap-8">
      <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-br from-card via-card to-secondary/70 p-6 shadow-sm sm:p-9">
        <BookOpenText
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -bottom-8 size-56 -rotate-12 text-primary/[0.04]"
        />

        <div className="relative flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left">
          <div className="relative shrink-0">
            <UserAvatar
              name={user.name}
              image={user.image}
              className="size-24 text-3xl shadow-md ring-4 ring-background sm:size-28"
            />
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-0.5 text-[11px] font-semibold tracking-wide text-accent-foreground shadow-xs">
              MAHASISWA
            </span>
          </div>

          <div className="flex flex-1 flex-col items-center gap-2 sm:items-start">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5 text-accent" />
                Selamat datang di Ruang Literasi
              </span>
              <span className="text-xs font-medium text-muted-foreground">@{user.username}</span>
            </div>

            <h1 className="font-serif text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {user.name}
            </h1>

            <div className="mt-1 w-full max-w-2xl rounded-2xl border-l-4 border-primary bg-background/80 px-4 py-3 text-left shadow-2xs">
              <p className="text-sm leading-relaxed text-foreground/85">
                Membaca bukan sekadar mengeja kata, melainkan melatih ketajaman berpikir. Buka lembaran baru hari ini, bedah gagasannya, dan tuangkan argumen terbaikmu.
              </p>
            </div>

            <div className="mt-2 flex w-full max-w-md flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-muted-foreground">Progres bacaan selesai</span>
                <span className="tabular-nums text-foreground">
                  {done.value} / {totalReadings.value} teks ({progressPct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="shrink-0 sm:self-start">
            <SettingsButton user={user} />
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2" aria-label="Menu utama">
        <Link
          href="/mahasiswa/bacaan"
          className="group flex flex-col gap-4 rounded-3xl bg-primary p-8 text-primary-foreground transition-transform hover:-translate-y-1"
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-foreground/15">
            <BookOpenText className="size-7" />
          </span>
          <h2 className="text-3xl font-semibold">Membaca Teks</h2>
          <p className="max-w-sm leading-relaxed text-primary-foreground/80">
            Buka bacaan dari dosen sebagai buku interaktif, lalu kerjakan tugasnya.
          </p>
          <span className="mt-2 inline-flex items-center gap-2 font-semibold">
            Mulai membaca <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        <Link
          href="/mahasiswa/nilai"
          className="group flex flex-col gap-4 rounded-3xl bg-accent p-8 text-accent-foreground transition-transform hover:-translate-y-1"
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-foreground/10">
            <Trophy className="size-7" />
          </span>
          <h2 className="text-3xl font-semibold">Nilai Tugas</h2>
          <p className="max-w-sm leading-relaxed text-accent-foreground/80">
            Lihat skor dan rincian nilai tiap kategori berpikir kritis.
          </p>
          <span className="mt-2 inline-flex items-center gap-2 font-semibold">
            Lihat nilai <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </section>
    </div>
  )
}