import { api } from '@/lib/utils'
import { AccessRole, CreateRoleInput, PermissionInfo, RolePosition, UpdateRoleInput } from '@/model/access'
import { isAxiosError } from 'axios'

export async function getPermissions(): Promise<PermissionInfo[]> {
  const res = await api.get('/api/itdm/permissions')
  return res.data.permissions ?? []
}

export async function getRoles(): Promise<AccessRole[]> {
  const res = await api.get('/api/itdm/roles')
  return res.data.roles ?? []
}

export async function createRole(input: CreateRoleInput): Promise<AccessRole> {
  const res = await api.post('/api/itdm/roles', input)
  return res.data
}

export async function updateRole(roleId: number, input: UpdateRoleInput): Promise<AccessRole> {
  const res = await api.patch(`/api/itdm/roles/${roleId}`, input)
  return res.data
}

export async function deleteRole(roleId: number): Promise<void> {
  await api.delete(`/api/itdm/roles/${roleId}`)
}

export async function reorderRoles(positions: RolePosition[]): Promise<AccessRole[]> {
  const res = await api.put('/api/itdm/roles/order', { positions })
  return res.data.roles ?? []
}

export function accessErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.error
    if (typeof message === 'string' && message) return message
    if (error.response?.status === 403) return 'Kamu tidak punya izin untuk aksi ini'
  }
  return 'Terjadi kesalahan, coba lagi'
}
