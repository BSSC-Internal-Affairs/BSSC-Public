'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { AccessRole, PermissionInfo } from '@/model/access'
import {
  accessErrorMessage,
  createRole,
  deleteRole,
  getPermissions,
  getRoles,
  reorderRoles,
  updateRole,
} from '@/service/access.service'
import { hasPermission, Permission } from '@/lib/permission'
import { useUser } from '@/context/user.context'
import { Button } from '@/components/ui/button'
import { RoleEditor } from './role-editor'

type Editing = { kind: 'none' } | { kind: 'new' } | { kind: 'edit'; role: AccessRole }

export default function RoleManager() {
  const user = useUser()
  const canManage = hasPermission(user, Permission.RoleManage)

  const [roles, setRoles] = useState<AccessRole[]>([])
  const [permissions, setPermissions] = useState<PermissionInfo[]>([])
  const [editing, setEditing] = useState<Editing>({ kind: 'none' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    () =>
      Promise.all([getRoles(), getPermissions()])
        .then(([nextRoles, nextPermissions]) => {
          setRoles(nextRoles)
          setPermissions(nextPermissions)
        })
        .catch((err) => setError(accessErrorMessage(err))),
    []
  )

  useEffect(() => {
    load()
  }, [load])

  async function run(action: () => Promise<unknown>) {
    setBusy(true)
    setError(null)
    try {
      await action()
      setEditing({ kind: 'none' })
    } catch (err) {
      setError(accessErrorMessage(err))
    } finally {
      await load()
      setBusy(false)
    }
  }

  function handleSave(name: string, keys: string[]) {
    if (editing.kind === 'edit') {
      const { role } = editing
      run(() => updateRole(role.roleId, { name, permissions: keys, version: role.version }))
    } else {
      run(() => createRole({ name, position: lowestFreePosition(roles), permissions: keys }))
    }
  }

  function handleDelete(role: AccessRole) {
    if (!window.confirm(`Hapus role ${role.name}? Semua anggota yang megang role ini bakal kehilangan aksesnya.`)) return
    run(() => deleteRole(role.roleId))
  }

  function handleMove(index: number, direction: -1 | 1) {
    const a = roles[index]
    const b = roles[index + direction]
    run(() =>
      reorderRoles([
        { roleId: a.roleId, position: b.position },
        { roleId: b.roleId, position: a.position },
      ])
    )
  }

  return (
    <div className="mx-auto w-95/100 px-6 py-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
      <section className="lg:col-span-3 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground/60">
            Urutan dari paling tinggi. Kamu cuman bisa ngatur role yang posisinya di bawah role tertinggimu.
          </p>
          {canManage && (
            <Button size="sm" onClick={() => setEditing({ kind: 'new' })} disabled={busy}>
              <Plus /> Role baru
            </Button>
          )}
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <ul className="space-y-2">
          {roles.map((role, index) => {
            const above = roles[index - 1]
            const below = roles[index + 1]
            return (
              <li key={role.roleId} className="bg-card border border-border rounded-lg px-4 py-3 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{role.name}</span>
                    {role.isSystem && <span className="text-xs rounded bg-primary/10 text-primary px-2 py-0.5">Sistem</span>}
                  </div>
                  <p className="text-xs text-foreground/60">
                    Posisi {role.position} · {role.permissions.length} permission
                  </p>
                </div>

                {canManage && (
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Naikin ${role.name}`}
                      disabled={busy || !canSwap(role, above)}
                      onClick={() => handleMove(index, -1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Turunin ${role.name}`}
                      disabled={busy || !canSwap(role, below)}
                      onClick={() => handleMove(index, 1)}
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Hapus ${role.name}`}
                      disabled={busy || role.isSystem}
                      onClick={() => handleDelete(role)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                )}
                <Button
                  size="icon-sm"
                  variant="outline"
                  aria-label={`Lihat ${role.name}`}
                  disabled={busy}
                  onClick={() => setEditing({ kind: 'edit', role })}
                >
                  <Pencil />
                </Button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="lg:col-span-2">
        {editing.kind !== 'none' && (
          <RoleEditor
            key={editing.kind === 'edit' ? `${editing.role.roleId}-${editing.role.version}` : 'new'}
            role={editing.kind === 'edit' ? editing.role : null}
            permissions={permissions}
            canManage={canManage}
            saving={busy}
            onSave={handleSave}
            onCancel={() => setEditing({ kind: 'none' })}
          />
        )}
      </section>
    </div>
  )
}

function canSwap(role: AccessRole, neighbour: AccessRole | undefined): boolean {
  return !!neighbour && !role.isSystem && !neighbour.isSystem
}

function lowestFreePosition(roles: AccessRole[]): number {
  const taken = new Set(roles.map((r) => r.position))
  let position = 1
  while (taken.has(position)) position++
  return position
}
