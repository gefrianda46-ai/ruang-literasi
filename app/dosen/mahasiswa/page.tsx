import Link from 'next/link'
import { asc, count, eq } from 'drizzle-orm'
import { ArrowLeft } from 'lucide-react'
import { StudentManager } from '@/components/dosen/student-manager'
import { Button } from '@/components/ui/button'
import { db } from '@/lib/db'
import { reading, submission, user } from '@/lib/db/schema'
import { requireUser } from '@/lib/session'

export default async function DosenMahasiswaPage() {
  await requireUser('dosen')

  const [students, [readingCount]] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        username: user.username,
        image: user.image,
        createdAt: user.createdAt,
        completedCount: count(submission.id),
      })
      .from(user)
      .leftJoin(submission, eq(submission.userId, user.id))
      .where(eq(user.role, 'mahasiswa'))
      .groupBy(user.id)
      .orderBy(asc(user.name)),
    db.select({ value: count() }).from(reading),
  ])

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

      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Kelola Mahasiswa</h1>
          <p className="mt-2 text-muted-foreground">
            Kelola akun mahasiswa terdaftar, tambah peserta baru, atau atur ulang kata sandi.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card px-5 py-3 text-sm">
          Total mahasiswa:{' '}
          <span className="text-base font-semibold tabular-nums">{students.length}</span>
        </div>
      </div>

      <StudentManager students={students} totalReadings={readingCount.value} />
    </div>
  )
}