'use server'

import { hashPassword } from 'better-auth/crypto'
import { and, eq, inArray } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { account, answer, submission, user } from '@/lib/db/schema'
import { getCurrentUser } from '@/lib/session'

const USERNAME_PATTERN = /^[a-z0-9_.]{3,30}$/

export async function createStudent(input: {
  name: string
  username: string
  password: string
}) {
  const current = await getCurrentUser()
  if (!current || current.role !== 'dosen') {
    return { ok: false as const, error: 'Tidak diizinkan.' }
  }

  const name = input.name.trim()
  const username = input.username.trim().toLowerCase()
  const password = input.password

  if (name.length < 2 || name.length > 80) {
    return { ok: false as const, error: 'Nama lengkap harus 2-80 karakter.' }
  }
  if (!USERNAME_PATTERN.test(username)) {
    return {
      ok: false as const,
      error: 'Username 3-30 karakter: huruf kecil, angka, titik, atau garis bawah.',
    }
  }
  if (password.length < 6 || password.length > 100) {
    return { ok: false as const, error: 'Kata sandi minimal 6 karakter.' }
  }

  try {
    await auth.api.signUpEmail({
      body: {
        name,
        email: `${username}@mail.literasi.app`,
        password,
        username,
      },
    })

    revalidatePath('/dosen/mahasiswa')
    revalidatePath('/dosen/nilai')
    return { ok: true as const }
  } catch (error) {
    const code = (error as { body?: { code?: string } })?.body?.code ?? ''
    if (code.includes('USERNAME') || code.includes('USER_ALREADY_EXISTS')) {
      return { ok: false as const, error: 'Username sudah digunakan.' }
    }
    console.error('Create student error:', error)
    return { ok: false as const, error: 'Gagal menambahkan mahasiswa.' }
  }
}

export async function updateStudent(input: {
  studentId: string
  name: string
  newPassword?: string
}) {
  const current = await getCurrentUser()
  if (!current || current.role !== 'dosen') {
    return { ok: false as const, error: 'Tidak diizinkan.' }
  }

  const name = input.name.trim()
  const newPassword = (input.newPassword ?? '').trim()

  if (name.length < 2 || name.length > 80) {
    return { ok: false as const, error: 'Nama lengkap harus 2-80 karakter.' }
  }
  if (newPassword && (newPassword.length < 6 || newPassword.length > 100)) {
    return { ok: false as const, error: 'Kata sandi baru minimal 6 karakter.' }
  }

  const [target] = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(eq(user.id, input.studentId))

  if (!target || target.role !== 'mahasiswa') {
    return { ok: false as const, error: 'Data mahasiswa tidak ditemukan.' }
  }

  await db.transaction(async (tx) => {
    await tx
      .update(user)
      .set({ name, updatedAt: new Date() })
      .where(eq(user.id, input.studentId))

    if (newPassword) {
      const hashed = await hashPassword(newPassword)
      await tx
        .update(account)
        .set({ password: hashed, updatedAt: new Date() })
        .where(
          and(
            eq(account.userId, input.studentId),
            eq(account.providerId, 'credential'),
          ),
        )
    }
  })

  revalidatePath('/dosen/mahasiswa')
  revalidatePath('/dosen/nilai')
  return { ok: true as const }
}

export async function deleteStudent(studentId: string) {
  const current = await getCurrentUser()
  if (!current || current.role !== 'dosen') {
    return { ok: false as const, error: 'Tidak diizinkan.' }
  }

  const [target] = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(eq(user.id, studentId))

  if (!target || target.role !== 'mahasiswa') {
    return { ok: false as const, error: 'Data mahasiswa tidak ditemukan.' }
  }

  await db.transaction(async (tx) => {
    const subs = await tx
      .select({ id: submission.id })
      .from(submission)
      .where(eq(submission.userId, studentId))

    if (subs.length > 0) {
      await tx.delete(answer).where(
        inArray(
          answer.submissionId,
          subs.map((s) => s.id),
        ),
      )
      await tx.delete(submission).where(eq(submission.userId, studentId))
    }

    await tx.delete(user).where(eq(user.id, studentId))
  })

  revalidatePath('/dosen/mahasiswa')
  revalidatePath('/dosen/nilai')
  return { ok: true as const }
}