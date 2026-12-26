import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { listProfiles, setUserRole } from '../../lib/api/admin'
import type { AdminProfile } from '../../lib/api/admin'
import { formatDate } from '../../lib/format'
import type { Role } from '../../types'

const roleLabel: Record<Role, string> = {
 penonton: 'Penonton',
 peserta: 'Peserta Lomba',
 admin: 'Admin',
}

export default function AdminUsersPage() {
 const { user } = useAuth()
 const [profiles, setProfiles] = useState<AdminProfile[]>([])
 const [loading, setLoading] = useState(true)
 const [error, setError] = useState<string | null>(null)
 const [busyId, setBusyId] = useState<string | null>(null)

 async function load() {
 try {
 setProfiles(await listProfiles())
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal memuat pengguna')
 } finally {
 setLoading(false)
 }
 }

 useEffect(() => {
 void load()
 }, [])

 async function onChangeRole(profile: AdminProfile, role: Role) {
 setBusyId(profile.id)
 setError(null)
 try {
 await setUserRole(profile.id, role)
 await load()
 } catch (err) {
 setError(err instanceof Error ? err.message : 'Gagal mengubah role')
 } finally {
 setBusyId(null)
 }
 }

 return (
 <div>
 <div className="mb-6">
 <h1 className="text-2xl font-extrabold text-primary-900">Pengguna</h1>
 <p className="mt-1 text-sm text-slate-500">Daftar akun terdaftar dan pengaturan role.</p>
 </div>

 {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

 <div className="rounded-3xl border border-primary-100 bg-white ">
 {loading ? (
 <div className="h-48 animate-pulse rounded-3xl bg-primary-50" />
 ) : profiles.length === 0 ? (
 <p className="py-16 text-center text-sm text-slate-500">Belum ada pengguna.</p>
 ) : (
 <div className="overflow-x-auto">
 <table className="w-full min-w-[680px] text-left text-sm">
 <thead>
 <tr className="border-b border-primary-100 text-xs uppercase tracking-wide text-slate-500">
 <th className="px-5 py-3 font-semibold">Nama</th>
 <th className="px-5 py-3 font-semibold">Email</th>
 <th className="px-5 py-3 font-semibold">Terdaftar</th>
 <th className="px-5 py-3 font-semibold">Role</th>
 </tr>
 </thead>
 <tbody>
 {profiles.map((profile) => (
 <tr key={profile.id} className="border-b border-primary-50 last:border-0">
 <td className="px-5 py-3 font-semibold text-primary-900">
 {profile.full_name}
 {profile.id === user?.id && <span className="ml-2 rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-700">Kamu</span>}
 </td>
 <td className="px-5 py-3 text-slate-600">{profile.email}</td>
 <td className="px-5 py-3 text-slate-500">{formatDate(profile.created_at)}</td>
 <td className="px-5 py-3">
 <select
 value={profile.role}
 disabled={busyId === profile.id}
 onChange={(e) => onChangeRole(profile, e.target.value as Role)}
 className="rounded-xl border border-primary-100 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-primary-900 outline-none focus:border-primary-400 disabled:opacity-50"
 >
 {(Object.keys(roleLabel) as Role[]).map((role) => (
 <option key={role} value={role}>{roleLabel[role]}</option>
 ))}
 </select>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 )}
 </div>
 </div>
 )
}
