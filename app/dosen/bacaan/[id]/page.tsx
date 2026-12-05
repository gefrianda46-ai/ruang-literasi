import Link from 'next/link'
import { notFound } from 'next/navigation'
import { asc, eq } from 'drizzle-orm'
import { ArrowLeft, UsersRound } from 'lucide-react'
import { FlipbookLoader } from '@/components/reader/flipbook-loader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { db } from '@/lib/db'
import { question, reading } from '@/lib/db/schema'
import { CATEGORIES, categoryLabel } from '@/lib/scoring'
import { requireUser } from '@/lib/session'

export default async function DosenReaderPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireUser('dosen')
  const { id } = await params
  const readingId = Number(id)
  if (!Number.isInteger(readingId)) notFound()

  const [item] = await db.select().from(reading).where(eq(reading.id, readingId))
  if (!item) notFound()

  const questions = await db
    .select()
    .from(question)
    .where(eq(question.readingId, readingId))
    .orderBy(asc(question.position))

  const orderedQuestions = CATEGORIES.flatMap((cat) =>
    questions.filter((q) => q.category === cat.key),
  )

  return (
    <div className="flex flex-col gap-6">
      <Button
        variant="ghost"
        className="w-fit"
        nativeButton={false}
        render={<Link href="/dosen" />}
      >
        <ArrowLeft /> Beranda dosen
      </Button>

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold text-balance sm:text-4xl">{item.title}</h1>
          {item.description ? (
            <p className="mt-2 leading-relaxed text-muted-foreground">{item.description}</p>
          ) : null}
        </div>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={`/dosen/nilai?r=${item.id}`} />}
        >
          <UsersRound /> Lihat Nilai Mahasiswa
        </Button>
      </div>

      <FlipbookLoader readingId={item.id} title={item.title} />

      {orderedQuestions.length > 0 ? (
        <section className="mt-4 flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 sm:p-8">
          <div>
            <h2 className="text-xl font-semibold">Daftar Pertanyaan & Kata Kunci</h2>
            <p className="text-sm text-muted-foreground">
              Pratinjau soal dan kata kunci penilaian yang tampil pada tugas mahasiswa.
            </p>
          </div>
          <ol className="flex flex-col gap-3">
            {orderedQuestions.map((q, index) => (
              <li key={q.id} className="flex flex-col gap-2 rounded-2xl bg-background p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium">
                    {index + 1}. {q.prompt}
                  </p>
                  <Badge variant="outline" className="shrink-0">
                    {categoryLabel(q.category)}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">Kata kunci:</span>
                  {q.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  )
}