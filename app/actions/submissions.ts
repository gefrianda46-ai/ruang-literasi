'use server'

import { eq, inArray } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { answer, submission } from '@/lib/db/schema'
import { getCurrentUser } from '@/lib/session'

export async function resetAllSubmissions(readingId?: number) {
  const current = await getCurrentUser()
  if (!current || current.role !== 'dosen') {
    return { ok: false as const, error: 'Tidak diizinkan.' }
  }

  try {
    await db.transaction(async (tx) => {
      if (typeof readingId === 'number' && Number.isInteger(readingId)) {
        const targetSubs = await tx
          .select({ id: submission.id })
          .from(submission)
          .where(eq(submission.readingId, readingId))

        if (targetSubs.length > 0) {
          await tx.delete(answer).where(
            inArray(
              answer.submissionId,
              targetSubs.map((s) => s.id),
            ),
          )
          await tx.delete(submission).where(eq(submission.readingId, readingId))
        }
      } else {
        await tx.delete(answer)
        await tx.delete(submission)
      }
    })

    revalidatePath('/dosen')
    revalidatePath('/dosen/nilai')
    revalidatePath('/dosen/mahasiswa')
    revalidatePath('/mahasiswa')
    revalidatePath('/mahasiswa/bacaan')
    revalidatePath('/mahasiswa/nilai')

    return { ok: true as const }
  } catch (error) {
    console.error('Reset submissions error:', error)
    return { ok: false as const, error: 'Gagal mereset data nilai dan jawaban.' }
  }
}