'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Pencil, Search, Trash2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { createStudent, deleteStudent, updateStudent } from '@/app/actions/students'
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { UserAvatar } from '@/components/user-avatar'

export type StudentRow = {
  id: string
  name: string
  username: string | null
  image: string | null
  createdAt: Date
  completedCount: number
}

export function StudentManager({
  students,
  totalReadings,
}: {
  students: StudentRow[]
  totalReadings: number
}) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [editing, setEditing] = useState<StudentRow | null>(null)

  const filtered = students.filter((s) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      s.name.toLowerCase().includes(q) ||
      (s.username ?? '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama atau username..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <AddStudentDialog
          open={addOpen}
          onOpenChange={setAddOpen}
          onSuccess={() => router.refresh()}
        />
      </div>

      <div className="overflow-hidden rounded-3xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mahasiswa</TableHead>
              <TableHead>Tanggal Daftar</TableHead>
              <TableHead>Tugas Selesai</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  {students.length === 0
                    ? 'Belum ada mahasiswa yang terdaftar.'
                    : 'Mahasiswa tidak ditemukan.'}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={student.name}
                        image={student.image}
                        className="size-9"
                      />
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-xs text-muted-foreground">
                          @{student.username}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(student.createdAt).toLocaleDateString('id-ID', {
                      dateStyle: 'medium',
                    })}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="tabular-nums">
                      {student.completedCount} / {totalReadings} bacaan
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${student.name}`}
                        onClick={() => setEditing(student)}
                      >
                        <Pencil />
                      </Button>
                      <DeleteStudentButton
                        id={student.id}
                        name={student.name}
                        onSuccess={() => router.refresh()}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <EditStudentDialog
        student={editing}
        onClose={() => setEditing(null)}
        onSuccess={() => router.refresh()}
      />
    </div>
  )
}

function AddStudentDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSuccess: () => void
}) {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [pending, startTransition] = useTransition()
  useGlobalLoading(pending, 'Menambahkan mahasiswa...')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const res = await createStudent({ name, username, password })
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success('Akun mahasiswa berhasil dibuat.')
      setName('')
      setUsername('')
      setPassword('')
      onOpenChange(false)
      onSuccess()
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={<Button />}>
        <UserPlus /> Tambah Mahasiswa
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Tambah Mahasiswa Baru</DialogTitle>
          <DialogDescription>
            Buat akun agar mahasiswa dapat langsung masuk dan mengerjakan tugas bacaan.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="add-student-name">Nama lengkap</Label>
            <Input
              id="add-student-name"
              required
              minLength={2}
              maxLength={80}
              placeholder="Contoh: Siti Aminah"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="add-student-username">Username</Label>
            <Input
              id="add-student-username"
              required
              minLength={3}
              maxLength={30}
              autoCapitalize="none"
              placeholder="Contoh: siti.aminah"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="add-student-password">Kata sandi awal</Label>
            <Input
              id="add-student-password"
              type="password"
              required
              minLength={6}
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : null} Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function EditStudentDialog({
  student,
  onClose,
  onSuccess,
}: {
  student: StudentRow | null
  onClose: () => void
  onSuccess: () => void
}) {
  const [name, setName] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [pending, startTransition] = useTransition()
  useGlobalLoading(pending, 'Menyimpan perubahan...')

  const [prevId, setPrevId] = useState<string | null>(null)
  if (student && student.id !== prevId) {
    setPrevId(student.id)
    setName(student.name)
    setNewPassword('')
  } else if (!student && prevId !== null) {
    setPrevId(null)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!student) return
    startTransition(async () => {
      const res = await updateStudent({
        studentId: student.id,
        name,
        newPassword,
      })
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success('Data mahasiswa berhasil diperbarui.')
      onClose()
      onSuccess()
    })
  }

  return (
    <Dialog open={Boolean(student)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Edit Data Mahasiswa</DialogTitle>
          <DialogDescription>
            Perbarui nama atau atur ulang kata sandi untuk @{student?.username}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-student-name">Nama lengkap</Label>
            <Input
              id="edit-student-name"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-student-password">
              Kata sandi baru (kosongkan jika tidak diganti)
            </Label>
            <Input
              id="edit-student-password"
              type="password"
              minLength={6}
              placeholder="Isi untuk mereset kata sandi"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={pending}
            >
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : null} Simpan Perubahan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteStudentButton({
  id,
  name,
  onSuccess,
}: {
  id: string
  name: string
  onSuccess: () => void
}) {
  const [pending, startTransition] = useTransition()
  useGlobalLoading(pending, 'Menghapus akun mahasiswa...')

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Hapus ${name}`}
            disabled={pending}
          />
        }
      >
        {pending ? (
          <Loader2 className="animate-spin" />
        ) : (
          <Trash2 className="text-destructive" />
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus akun mahasiswa ini?</AlertDialogTitle>
          <AlertDialogDescription>
            Akun &quot;{name}&quot; beserta seluruh riwayat jawaban dan nilainya akan
            dihapus permanen.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() =>
              startTransition(async () => {
                const res = await deleteStudent(id)
                if (res.ok) {
                  toast.success('Akun mahasiswa dihapus.')
                  onSuccess()
                } else {
                  toast.error(res.error)
                }
              })
            }
          >
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}