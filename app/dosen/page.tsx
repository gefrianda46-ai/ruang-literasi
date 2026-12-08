import Link from 'next/link'
import { count, desc, eq } from 'drizzle-orm'
import {
  ArrowRight,
  BookOpenText,
  Eye,
  FilePlus2,
  FileText,
  Sparkles,
  UserCog,
  UsersRound,
} from 'lucide-react'
import { DeleteReadingButton } from '@/components/dosen/delete-reading-button'
import { SettingsButton } from '@/components/settings-button'
import { Button } from '@/components/ui/button'
import { UserAvatar } from '@/components/user-avatar'
import { db } from '@/lib/db'
import { reading, submission } from '@/lib/db/schema'
import { requireUser } from '@/lib/session'

export default async function DosenHome() {
  const user = await requireUser('dosen')
  const readings = await db
    .select({
      id: reading.id,
      title: reading.title,
      createdAt: reading.createdAt,
      submissions: count(submission.id),
    })
    .from(reading)
    .leftJoin(submission, eq(submission.readingId, reading.id))
    .groupBy(reading.id)
    .orderBy(desc(reading.createdAt))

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
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-[11px] font-semibold tracking-wide text-primary-foreground shadow-xs">
              DOSEN
            </span>
          </div>

          <div className="flex flex-1 flex-col items-center gap-2 sm:items-start">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent-foreground">
                <Sparkles className="size-3.5 text-accent" />
                Selamat datang di Ruang Literasi
              </span>
              <span className="text-xs font-medium text-muted-foreground">@{user.username}</span>
            </div>

            <h1 className="font-serif text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {user.name}
            </h1>

            <div className="mt-1 w-full max-w-2xl rounded-2xl border-l-4 border-accent bg-background/80 px-4 py-3 text-left shadow-2xs">
              <p className="text-sm leading-relaxed text-foreground/85">
              Kelola bahan bacaan interaktif, rancang pertanyaan berpikir kritis, dan pantau perkembangan analisis mahasiswa dalam satu ruang terpadu.
              </p>
            </div>
          </div>

          <div className="shrink-0 sm:self-start">
            <SettingsButton user={user} />
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3" aria-label="Menu utama">
        <Link
          href="/dosen/tambah"
          className="group flex flex-col gap-4 rounded-3xl bg-primary p-7 text-primary-foreground transition-transform hover:-translate-y-1"
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-foreground/15">
            <FilePlus2 className="size-7" />
          </span>
          <h2 className="text-2xl font-semibold">Tambah Teks dan Tugas</h2>
          <p className="leading-relaxed text-primary-foreground/80">
            Unggah PDF bacaan dan susun pertanyaan dengan kata kunci penilaian.
          </p>
          <span className="mt-auto inline-flex items-center gap-2 pt-2 font-semibold">
            Buat baru <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        <Link
          href="/dosen/nilai"
          className="group flex flex-col gap-4 rounded-3xl bg-accent p-7 text-accent-foreground transition-transform hover:-translate-y-1"
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-foreground/10">
            <UsersRound className="size-7" />
          </span>
          <h2 className="text-2xl font-semibold">Nilai Mahasiswa</h2>
          <p className="leading-relaxed text-accent-foreground/80">
            Pantau siapa yang sudah mengerjakan, skor, dan jawaban tiap mahasiswa.
          </p>
          <span className="mt-auto inline-flex items-center gap-2 pt-2 font-semibold">
            Lihat nilai <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        <Link
          href="/dosen/mahasiswa"
          className="group flex flex-col gap-4 rounded-3xl border border-border bg-card p-7 text-card-foreground shadow-xs transition-transform hover:-translate-y-1"
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <UserCog className="size-7" />
          </span>
          <h2 className="text-2xl font-semibold">Kelola Mahasiswa</h2>
          <p className="leading-relaxed text-muted-foreground">
            Lihat daftar peserta, tambah akun baru, atau reset kata sandi mahasiswa.
          </p>
          <span className="mt-auto inline-flex items-center gap-2 pt-2 font-semibold text-primary">
            Kelola akun <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold">Bacaan yang sudah diunggah</h2>
        {readings.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
            Belum ada bacaan. Mulai dengan menambah teks dan tugas pertama.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {readings.map((r) => (
              <li
                key={r.id}
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileText className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{r.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {r.createdAt.toLocaleDateString('id-ID', { dateStyle: 'medium' })} · {r.submissions} tugas masuk
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Lihat bacaan ${r.title}`}
                    nativeButton={false}
                    render={<Link href={`/dosen/bacaan/${r.id}`} />}
                  >
                    <Eye />
                  </Button>
                  <DeleteReadingButton id={r.id} title={r.title} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}