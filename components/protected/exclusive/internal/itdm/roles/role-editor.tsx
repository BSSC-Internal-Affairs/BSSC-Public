'use client'

import { useState } from 'react'
import { AccessRole, PermissionInfo } from '@/model/access'
import { Button } from '@/components/ui/button'

type RoleEditorProps = {
  role: AccessRole | null
  permissions: PermissionInfo[]
  canManage: boolean
  saving: boolean
  onSave: (name: string, permissions: string[]) => void
  onCancel: () => void
}

export function RoleEditor({ role, permissions, canManage, saving, onSave, onCancel }: RoleEditorProps) {
  const [name, setName] = useState(role?.name ?? '')
  const [selected, setSelected] = useState<string[]>(role?.permissions ?? [])

  const grantsLocked = !canManage || (role?.isSystem ?? false)

  const byDomain = permissions.reduce<Record<string, PermissionInfo[]>>((groups, p) => {
    ;(groups[p.domain] ??= []).push(p)
    return groups
  }, {})

  function toggle(key: string) {
    setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6 space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-foreground">{role ? `Edit ${role.name}` : 'Role baru'}</h3>
        {role?.isSystem && (
          <p className="text-sm text-foreground/60 mt-1">Role sistem: permission-nya ngga bisa diubah.</p>
        )}
      </div>

      <label className="block space-y-1">
        <span className="text-sm font-medium text-foreground/70">Nama</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={!canManage}
          className="w-full px-3 py-2 rounded border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </label>

      <div className="space-y-4">
        {Object.entries(byDomain).map(([domain, perms]) => (
          <fieldset key={domain} className="space-y-2">
            <legend className="text-sm font-semibold uppercase tracking-wide text-foreground/60">{domain}</legend>
            {perms.map((p) => (
              <label key={p.key} className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={selected.includes(p.key)}
                  onChange={() => toggle(p.key)}
                  disabled={grantsLocked}
                  className="mt-1"
                />
                <span>
                  <span className="font-medium text-foreground">{p.key}</span>
                  <span className="block text-foreground/60">{p.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>

      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          Batal
        </Button>
        {canManage && (
          <Button onClick={() => onSave(name.trim(), selected)} disabled={saving || !name.trim()}>
            {saving ? 'Menyimpan…' : 'Simpan'}
          </Button>
        )}
      </div>
    </div>
  )
}
